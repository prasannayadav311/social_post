// Schedule page functions

document.addEventListener('DOMContentLoaded', () => {
    // Set minimum date to now
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    document.getElementById('scheduled-time').min = now.toISOString().slice(0, 16);

    // Add event listeners for preview
    document.getElementById('title').addEventListener('input', updatePreview);
    document.getElementById('content').addEventListener('input', updatePreview);
    document.getElementById('platform').addEventListener('change', updatePreview);
    document.getElementById('hashtags').addEventListener('input', updatePreview);
    document.getElementById('content').addEventListener('input', updateCharCount);

    // File upload drag and drop
    const fileUploadWrapper = document.querySelector('.file-upload-wrapper');
    const fileInput = document.getElementById('media-file');
    const fileLabel = document.querySelector('.file-upload-label');

    fileLabel.addEventListener('click', () => fileInput.click());

    fileUploadWrapper.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileLabel.style.borderColor = 'var(--secondary-color)';
        fileLabel.style.background = 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)';
    });

    fileUploadWrapper.addEventListener('dragleave', () => {
        fileLabel.style.borderColor = 'var(--primary-color)';
        fileLabel.style.background = 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)';
    });

    fileUploadWrapper.addEventListener('drop', (e) => {
        e.preventDefault();
        fileLabel.style.borderColor = 'var(--primary-color)';
        fileLabel.style.background = 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            previewMedia({ target: fileInput });
        }
    });

    updatePreview();
});

function updateCharCount() {
    const content = document.getElementById('content').value;
    document.getElementById('char-count').textContent = content.length;
}

function updatePreview() {
    const title = document.getElementById('title').value || 'Your post title will appear here';
    const content = document.getElementById('content').value || 'Your post content will appear here...';
    const platform = document.getElementById('platform').value || 'Platform';
    const hashtags = document.getElementById('hashtags').value || '';

    document.getElementById('preview-title').textContent = title;
    document.getElementById('preview-content').textContent = content;
    document.getElementById('preview-platform').innerHTML = platform ? getPlatformDisplay(platform) : 'Platform';
    document.getElementById('preview-hashtags').textContent = hashtags;
}

function previewMedia(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        showError('Please upload an image file');
        event.target.value = '';
        return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
        showError('File size must be less than 10MB');
        event.target.value = '';
        return;
    }

    // Update file name display
    document.getElementById('file-name').textContent = file.name;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
        const previewImg = document.getElementById('preview-image');
        previewImg.src = e.target.result;
        document.getElementById('media-preview').style.display = 'block';

        // Update preview section
        document.getElementById('preview-media-img').src = e.target.result;
        document.getElementById('preview-media-container').style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function previewVoice(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('audio/')) {
        showError('Please upload an audio file');
        event.target.value = '';
        return;
    }

    // Validate file size (50MB max)
    if (file.size > 50 * 1024 * 1024) {
        showError('Voice file size must be less than 50MB');
        event.target.value = '';
        return;
    }

    // Update file name display
    document.getElementById('voice-file-name').textContent = file.name;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
        const previewAudio = document.getElementById('preview-audio');
        previewAudio.src = e.target.result;
        document.getElementById('voice-preview').style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function clearMediaPreview() {
    document.getElementById('media-file').value = '';
    document.getElementById('file-name').textContent = 'Click to upload or drag and drop';
    document.getElementById('media-preview').style.display = 'none';
    document.getElementById('preview-media-container').style.display = 'none';
    document.getElementById('voice-file').value = '';
    document.getElementById('voice-file-name').textContent = 'Click to upload or drag and drop';
    document.getElementById('voice-preview').style.display = 'none';
}

async function createPost(event) {
    event.preventDefault();

    const title = document.getElementById('title').value;
    const content = document.getElementById('content').value;
    const platform = document.getElementById('platform').value;
    const scheduledTime = document.getElementById('scheduled-time').value;
    const hashtags = document.getElementById('hashtags').value;
    const mediaFile = document.getElementById('media-file').files[0];
    const voiceFile = document.getElementById('voice-file').files[0];

    // Validation
    if (!title || !content || !platform || !scheduledTime) {
        showError('Please fill in all required fields');
        return;
    }

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Scheduling...';

    try {
        // Create FormData for multipart upload
        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('platform', platform);
        formData.append('status', 'scheduled');
        formData.append('scheduled_time', new Date(scheduledTime).toISOString());
        formData.append('hashtags', hashtags);
        
        if (mediaFile) {
            formData.append('media_file', mediaFile);
        }

        if (voiceFile) {
            formData.append('voice_file', voiceFile);
        }

        const response = await fetch('/api/posts', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            showSuccess('Post scheduled successfully!');
            document.getElementById('scheduleForm').reset();
            clearMediaPreview();
            updatePreview();
            
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 2000);
        } else {
            showError(data.error || 'Failed to create post');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Schedule Post';
        }
    } catch (error) {
        showError('An error occurred: ' + error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Schedule Post';
    }
}

function getPlatformDisplay(platform) {
    const displays = {
        twitter: '<img src="/static/images/twitter-logo.svg" alt="Twitter" style="width:16px; height:16px; vertical-align:middle;"> Twitter',
        facebook: '<img src="/static/images/facebook-logo.svg" alt="Facebook" style="width:16px; height:16px; vertical-align:middle;"> Facebook',
        instagram: '<img src="/static/images/instagram-logo.svg" alt="Instagram" style="width:16px; height:16px; vertical-align:middle;"> Instagram',
        linkedin: '<img src="/static/images/linkedin-logo.svg" alt="LinkedIn" style="width:16px; height:16px; vertical-align:middle;"> LinkedIn',
        whatsapp: '<img src="/static/images/whatsapp-logo.svg" alt="WhatsApp" style="width:16px; height:16px; vertical-align:middle;"> WhatsApp'
    };
    return displays[platform] || platform.charAt(0).toUpperCase() + platform.slice(1);
}

function showSuccess(message) {
    const successMsg = document.getElementById('successMessage');
    const span = successMsg.querySelector('span') || document.createElement('span');
    span.textContent = message;
    successMsg.querySelector('span') ? null : successMsg.appendChild(span);
    successMsg.style.display = 'flex';
    document.getElementById('errorMessage').style.display = 'none';
}

function showError(message) {
    const errorMsg = document.getElementById('errorMessage');
    const span = errorMsg.querySelector('span') || document.createElement('span');
    span.textContent = message;
    errorMsg.querySelector('span') ? null : errorMsg.appendChild(span);
    errorMsg.style.display = 'flex';
    document.getElementById('successMessage').style.display = 'none';
}
