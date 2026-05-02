from flask import Blueprint, render_template, request, jsonify
from datetime import datetime
from app import db
from app.models import SocialPost, Account
import os
from werkzeug.utils import secure_filename

main_bp = Blueprint('main', __name__)
api_bp = Blueprint('api', __name__)

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'static', 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB for videos

# Ensure upload folder exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Main Routes
@main_bp.route('/')
def index():
    return render_template('index.html')

@main_bp.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@main_bp.route('/schedule')
def schedule():
    return render_template('schedule.html')

# API Routes
@api_bp.route('/posts', methods=['GET'])
def get_posts():
    """Get all posts with optional filtering"""
    status = request.args.get('status')
    platform = request.args.get('platform')
    
    query = SocialPost.query
    
    if status:
        query = query.filter_by(status=status)
    if platform:
        query = query.filter_by(platform=platform)
    
    posts = query.order_by(SocialPost.created_at.desc()).all()
    return jsonify([post.to_dict() for post in posts])

@api_bp.route('/posts', methods=['POST'])
def create_post():
    """Create a new social media post"""
    try:
        title = request.form.get('title')
        content = request.form.get('content')
        platform = request.form.get('platform')
        status = request.form.get('status', 'draft')
        scheduled_time_str = request.form.get('scheduled_time')
        hashtags = request.form.get('hashtags')
        media_url = None
        voice_url = None

        # Validation
        if not all([title, content, platform]):
            return jsonify({'error': 'Missing required fields'}), 400

        # Handle media file upload
        if 'media_file' in request.files:
            file = request.files['media_file']
            if file and file.filename and allowed_file(file.filename):
                # Check file size
                file.seek(0, os.SEEK_END)
                file_size = file.tell()
                file.seek(0)
                
                if file_size > MAX_FILE_SIZE:
                    return jsonify({'error': 'File size exceeds 50MB limit'}), 400
                
                # Save file with secure filename
                filename = secure_filename(f"{datetime.utcnow().timestamp()}_{file.filename}")
                filepath = os.path.join(UPLOAD_FOLDER, filename)
                file.save(filepath)
                media_url = f"/static/uploads/{filename}"
            elif file and file.filename:
                return jsonify({'error': 'File type not allowed. Use PNG, JPG, GIF, WEBP, MP4, AVI, MOV, WMV, FLV, WEBM, MP3, WAV, OGG, M4A, AAC, or FLAC'}), 400

        # Handle voice file upload
        if 'voice_file' in request.files:
            file = request.files['voice_file']
            if file and file.filename and allowed_file(file.filename):
                # Check file size
                file.seek(0, os.SEEK_END)
                file_size = file.tell()
                file.seek(0)
                
                if file_size > MAX_FILE_SIZE:
                    return jsonify({'error': 'Voice file size exceeds 50MB limit'}), 400
                
                # Save file with secure filename
                filename = secure_filename(f"{datetime.utcnow().timestamp()}_{file.filename}")
                filepath = os.path.join(UPLOAD_FOLDER, filename)
                file.save(filepath)
                voice_url = f"/static/uploads/{filename}"
            elif file and file.filename:
                return jsonify({'error': 'Voice file type not allowed. Use MP3, WAV, OGG, M4A, AAC, or FLAC'}), 400

        # Parse scheduled time
        scheduled_time = None
        if scheduled_time_str:
            try:
                scheduled_time = datetime.fromisoformat(scheduled_time_str)
            except ValueError:
                return jsonify({'error': 'Invalid datetime format'}), 400

        # Create post
        post = SocialPost(
            title=title,
            content=content,
            platform=platform,
            status=status,
            scheduled_time=scheduled_time,
            media_url=media_url,
            voice_url=voice_url,
            hashtags=hashtags
        )
        
        db.session.add(post)
        db.session.commit()
        
        return jsonify({
            'message': 'Post created successfully',
            'post': post.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@api_bp.route('/posts/<int:post_id>', methods=['GET'])
def get_post(post_id):
    """Get a specific post"""
    post = SocialPost.query.get_or_404(post_id)
    return jsonify(post.to_dict())

@api_bp.route('/posts/<int:post_id>', methods=['PUT'])
def update_post(post_id):
    """Update a post"""
    post = SocialPost.query.get_or_404(post_id)
    data = request.get_json()
    
    try:
        if 'title' in data:
            post.title = data['title']
        if 'content' in data:
            post.content = data['content']
        if 'platform' in data:
            post.platform = data['platform']
        if 'status' in data:
            post.status = data['status']
        if 'scheduled_time' in data and data['scheduled_time']:
            post.scheduled_time = datetime.fromisoformat(data['scheduled_time'])
        if 'media_url' in data:
            post.media_url = data['media_url']
        if 'voice_url' in data:
            post.voice_url = data['voice_url']
        if 'hashtags' in data:
            post.hashtags = data['hashtags']
        
        db.session.commit()
        return jsonify({'message': 'Post updated successfully', 'post': post.to_dict()})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@api_bp.route('/posts/<int:post_id>', methods=['DELETE'])
def delete_post(post_id):
    """Delete a post"""
    post = SocialPost.query.get_or_404(post_id)
    try:
        db.session.delete(post)
        db.session.commit()
        return jsonify({'message': 'Post deleted successfully'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@api_bp.route('/accounts', methods=['GET'])
def get_accounts():
    """Get all social media accounts"""
    accounts = Account.query.all()
    return jsonify([account.to_dict() for account in accounts])

@api_bp.route('/accounts', methods=['POST'])
def create_account():
    """Add a new social media account"""
    data = request.get_json()
    
    try:
        account = Account(
            username=data.get('username'),
            email=data.get('email'),
            platform=data.get('platform'),
            api_key=data.get('api_key')
        )
        
        db.session.add(account)
        db.session.commit()
        
        return jsonify({
            'message': 'Account added successfully',
            'account': account.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@api_bp.route('/stats', methods=['GET'])
def get_stats():
    """Get dashboard statistics"""
    total_posts = SocialPost.query.count()
    published_posts = SocialPost.query.filter_by(status='published').count()
    scheduled_posts = SocialPost.query.filter_by(status='scheduled').count()
    draft_posts = SocialPost.query.filter_by(status='draft').count()
    
    posts_by_platform = db.session.query(
        SocialPost.platform,
        db.func.count(SocialPost.id)
    ).group_by(SocialPost.platform).all()
    
    return jsonify({
        'total_posts': total_posts,
        'published_posts': published_posts,
        'scheduled_posts': scheduled_posts,
        'draft_posts': draft_posts,
        'posts_by_platform': {platform: count for platform, count in posts_by_platform}
    })
