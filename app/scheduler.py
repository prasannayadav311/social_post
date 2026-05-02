from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
from app.models import SocialPost
from app import db
import logging

scheduler = BackgroundScheduler()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def publish_scheduled_posts():
    """Check and publish scheduled posts"""
    with db.app.app_context():
        now = datetime.utcnow()
        scheduled_posts = SocialPost.query.filter(
            SocialPost.status == 'scheduled',
            SocialPost.scheduled_time <= now
        ).all()
        
        for post in scheduled_posts:
            try:
                # Here you would integrate with actual social media APIs
                # For now, we'll just update the status
                post.status = 'published'
                post.published_time = now
                db.session.commit()
                logger.info(f"Successfully published post {post.id} to {post.platform}")
            except Exception as e:
                post.status = 'failed'
                db.session.commit()
                logger.error(f"Failed to publish post {post.id} to {post.platform}: {str(e)}")

def init_scheduler(app):
    """Initialize the scheduler"""
    global scheduler
    scheduler.remove_all_jobs()
    scheduler.add_job(
        func=publish_scheduled_posts,
        trigger="interval",
        seconds=30,  # Check every 30 seconds
        id='publish_posts',
        name='Publish scheduled posts',
        replace_existing=True
    )
    
    if not scheduler.running:
        scheduler.start()
        logger.info("Background scheduler started successfully")
