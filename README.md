# Social Media Automation 🚀

A Flask-based web application for scheduling and automating social media posts across multiple platforms (Twitter, Facebook, Instagram, LinkedIn).

## Features

✨ **Smart Scheduling** - Schedule posts for optimal times  
📱 **Multi-Platform Support** - Post to multiple social media platforms  
📊 **Dashboard** - Real-time analytics and post management  
🎨 **Modern UI** - Beautiful, responsive user interface  
⏰ **Automatic Publishing** - Background scheduler for automated posting  
🖼️ **Photo Upload** - Upload and attach images directly to posts  
#️⃣ **Hashtag Support** - Manage hashtags with your posts  

## Project Structure

```
social_media_automation/
├── app/
│   ├── templates/           # HTML templates
│   │   ├── index.html      # Landing page
│   │   ├── dashboard.html  # Dashboard
│   │   └── schedule.html   # Post creation
│   ├── static/
│   │   ├── css/
│   │   │   └── style.css   # Styling
│   │   ├── js/
│   │   │   ├── main.js
│   │   │   ├── dashboard.js
│   │   │   └── schedule.js
│   │   └── images/
│   ├── __init__.py         # Flask app initialization
│   ├── models.py           # Database models
│   ├── routes.py           # API routes
│   └── scheduler.py        # Background scheduler
├── config.py               # Configuration
├── run.py                  # Entry point
├── requirements.txt        # Dependencies
└── README.md              # This file
```

## Installation

### 1. Prerequisites
- Python 3.8+
- pip (Python package manager)

### 2. Clone/Setup Project
```bash
cd social_media_automation
```

### 3. Create Virtual Environment (Optional but Recommended)
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

### 4. Install Dependencies
```bash
pip install -r requirements.txt
```

## Running the Application

### Development Mode
```bash
python run.py
```

The application will be available at `http://localhost:5000`

### Default Credentials
- No authentication required in development mode

## Usage

### 1. **Home Page**
   - Navigate to http://localhost:5000
   - View features and get started

### 2. **Create a Post**
   - Click "Create Post" in navigation
   - Fill in:
     - Post Title
     - Post Content
     - Platform (Twitter, Facebook, Instagram, LinkedIn)
     - Schedule Time (when to post)
     - Hashtags (optional)
     - **Upload Photo** (optional - drag & drop or click to upload)
   - Click "Schedule Post"
   - Live preview updates as you type and upload images

### 3. **Dashboard**
   - View all posts with status
   - Statistics: Total, Published, Scheduled, Draft posts
   - Filter by status or platform
   - Edit or delete posts
   - Real-time updates

### 4. **Post Status Flow**
   - **Draft**: Initial state, not scheduled
   - **Scheduled**: Waiting for scheduled time
   - **Published**: Successfully posted
   - **Failed**: Failed to post

## API Endpoints

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `GET /api/posts/<id>` - Get specific post
- `PUT /api/posts/<id>` - Update post
- `DELETE /api/posts/<id>` - Delete post

### Accounts
- `GET /api/accounts` - Get all accounts
- `POST /api/accounts` - Add new account

### Statistics
- `GET /api/stats` - Get dashboard statistics

## Database

SQLite database (`social_media.db`) is automatically created on first run.

### Tables
- **social_posts**: Stores all social media posts with media URLs
- **accounts**: Stores social media account credentials

### Upload Configuration
- **Supported Formats**: PNG, JPG, JPEG, GIF, WEBP
- **Max File Size**: 10MB
- **Upload Location**: `app/static/uploads/`
- **File Access**: Uploaded files are accessible via `/static/uploads/filename`

## Configuration

Edit `config.py` to modify:
- Database URI
- Secret key
- Debug mode
- Environment settings

## Background Scheduler

The app includes a background scheduler that:
- Checks for scheduled posts every 30 seconds
- Automatically publishes posts when scheduled time arrives
- Updates post status to "published"

## Integration with Social Media APIs

To integrate with actual social media APIs:

1. Add API credentials in `Account` model
2. Modify `scheduler.py` `publish_scheduled_posts()` function
3. Implement API calls using respective SDK:
   - **Twitter**: `tweepy`
   - **Facebook**: `facebook-sdk`
   - **Instagram**: `instagrapi`
   - **LinkedIn**: `linkedin-python`

Example:
```python
pip install tweepy facebook-sdk instagrapi python-linkedin
```

## Technologies Used

- **Backend**: Flask, SQLAlchemy
- **Frontend**: HTML5, CSS3, JavaScript
- **Database**: SQLite
- **Scheduler**: APScheduler
- **HTTP**: Flask-CORS

## Future Enhancements

- [ ] User authentication and authorization
- [ ] Social media API integration
- [ ] Advanced analytics and insights
- [ ] Post templates
- [ ] Content calendar view
- [ ] Team collaboration
- [ ] A/B testing for posts
- [ ] AI-powered content suggestions

## Troubleshooting

### Port 5000 already in use
```bash
# Change port in run.py
app.run(port=5001)
```

### Database errors
```bash
# Delete and recreate database
rm social_media.db
python run.py
```

### Import errors
```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

## Contributing

Feel free to fork, modify, and submit pull requests!

## License

MIT License - Open for hackathon and learning purposes

## Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ for Hackathon**
