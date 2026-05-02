// Main JS functions

async function createPost(event) {
    event.preventDefault();

    const title = document.getElementById('title').value;
    const content = document.getElementById('content').value;
    const platform = document.getElementById('platform').value;
    const scheduledTime = document.getElementById('scheduled-time').value;
    const mediaUrl = document.getElementById('media-url').value;
    const hashtags = document.getElementById('hashtags').value;

    const formattedTime = new Date(scheduledTime).toISOString();

    try {
        const response = await fetch('/api/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title,
                content,
                platform,
                status: 'scheduled',
                scheduled_time: formattedTime,
                media_url: mediaUrl,
                hashtags
            })
        });

        const data = await response.json();

        if (response.ok) {
            document.getElementById('scheduleForm').reset();
            showSuccessMessage('Post scheduled successfully!');
            setTimeout(() => window.location.href = '/dashboard', 2000);
        } else {
            showErrorMessage(data.error || 'Failed to create post');
        }
    } catch (error) {
        showErrorMessage('An error occurred: ' + error.message);
    }
}

function showSuccessMessage(message) {
    const msgElement = document.getElementById('successMessage');
    if (msgElement) {
        msgElement.textContent = message;
        msgElement.style.display = 'block';
    }
}

function showErrorMessage(message) {
    const msgElement = document.getElementById('errorMessage');
    if (msgElement) {
        msgElement.textContent = message;
        msgElement.style.display = 'block';
    }
}

// Update character count
const contentField = document.getElementById('content');
if (contentField) {
    contentField.addEventListener('input', () => {
        document.getElementById('char-count').textContent = contentField.value.length;
    });
}

// Update preview
const titleField = document.getElementById('title');
const platformField = document.getElementById('platform');

if (titleField) {
    titleField.addEventListener('input', updatePreview);
}
if (contentField) {
    contentField.addEventListener('input', updatePreview);
}
if (platformField) {
    platformField.addEventListener('change', updatePreview);
}

function updatePreview() {
    const title = document.getElementById('title')?.value || 'Your post title will appear here';
    const content = document.getElementById('content')?.value || 'Your post content will appear here...';
    const platform = document.getElementById('platform')?.value || 'Platform';
    const hashtags = document.getElementById('hashtags')?.value || '';

    document.getElementById('preview-title').textContent = title;
    document.getElementById('preview-content').textContent = content;
    document.getElementById('preview-platform').textContent = platform.toUpperCase();
    document.getElementById('preview-hashtags').textContent = hashtags;
}
