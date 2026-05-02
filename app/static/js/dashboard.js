// Dashboard functions

let allPosts = [];

document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    loadPosts();
    startAnimations();
});

function startAnimations() {
    // Add animation to stat cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.8s ease-out ${index * 0.1}s backwards`;
    });
}

async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();

        document.getElementById('total-posts').textContent = stats.total_posts;
        document.getElementById('published-posts').textContent = stats.published_posts;
        document.getElementById('scheduled-posts').textContent = stats.scheduled_posts;
        document.getElementById('draft-posts').textContent = stats.draft_posts;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadPosts() {
    try {
        const response = await fetch('/api/posts');
        allPosts = await response.json();
        displayPosts(allPosts);
    } catch (error) {
        console.error('Error loading posts:', error);
    }
}

function displayPosts(posts) {
    const tbody = document.getElementById('posts-tbody');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center"><i class="fas fa-inbox"></i> No posts found</td></tr>';
        return;
    }

    tbody.innerHTML = posts.map(post => {
        const mediaHtml = post.media_url ? ` <i class="fas fa-image" title="Has media"></i>` : '';
        const voiceHtml = post.voice_url ? ` <i class="fas fa-microphone" title="Has voice message"></i>` : '';
        const platformIcon = getPlatformIcon(post.platform);
        return `
            <tr>
                <td><strong>${post.title}</strong>${mediaHtml}${voiceHtml}</td>
                <td><span class="status-badge">${platformIcon} ${post.platform.charAt(0).toUpperCase() + post.platform.slice(1)}</span></td>
                <td><span class="status-badge status-${post.status}">${post.status}</span></td>
                <td>${formatDate(post.scheduled_time)}</td>
                <td>
                    <div class="action-buttons">
                        <button onclick="viewPost(${post.id})" class="btn btn-secondary" title="View details">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button onclick="editPost(${post.id})" class="btn btn-warning">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button onclick="deletePost(${post.id})" class="btn btn-danger">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function viewPost(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post) return;

    alert(`Post: ${post.title}\n\nContent: ${post.content}\n\nPlatform: ${post.platform}\nStatus: ${post.status}`);
}

function filterPosts() {
    const status = document.getElementById('status-filter').value;
    const platform = document.getElementById('platform-filter').value;

    let filtered = allPosts;

    if (status) {
        filtered = filtered.filter(p => p.status === status);
    }
    if (platform) {
        filtered = filtered.filter(p => p.platform === platform);
    }

    displayPosts(filtered);
}

async function editPost(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post) return;

    document.getElementById('edit-post-id').value = postId;
    document.getElementById('edit-title').value = post.title;
    document.getElementById('edit-content').value = post.content;
    document.getElementById('edit-platform').value = post.platform;
    document.getElementById('edit-scheduled-time').value = formatDateTimeLocal(post.scheduled_time);

    document.getElementById('editModal').style.display = 'block';
}

async function updatePost(event) {
    event.preventDefault();

    const postId = document.getElementById('edit-post-id').value;
    const title = document.getElementById('edit-title').value;
    const content = document.getElementById('edit-content').value;
    const platform = document.getElementById('edit-platform').value;
    const scheduledTime = document.getElementById('edit-scheduled-time').value;

    try {
        const response = await fetch(`/api/posts/${postId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title,
                content,
                platform,
                scheduled_time: new Date(scheduledTime).toISOString()
            })
        });

        if (response.ok) {
            closeModal();
            loadPosts();
            alert('Post updated successfully!');
        }
    } catch (error) {
        alert('Error updating post: ' + error.message);
    }
}

async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
        const response = await fetch(`/api/posts/${postId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadPosts();
            alert('Post deleted successfully!');
        }
    } catch (error) {
        alert('Error deleting post: ' + error.message);
    }
}

function closeModal() {
    document.getElementById('editModal').style.display = 'none';
}

function getPlatformIcon(platform) {
    const icons = {
        twitter: '<img src="/static/images/twitter-logo.svg" alt="Twitter" style="width:16px; height:16px; vertical-align:middle;">',
        facebook: '<img src="/static/images/facebook-logo.svg" alt="Facebook" style="width:16px; height:16px; vertical-align:middle;">',
        instagram: '<img src="/static/images/instagram-logo.svg" alt="Instagram" style="width:16px; height:16px; vertical-align:middle;">',
        linkedin: '<img src="/static/images/linkedin-logo.svg" alt="LinkedIn" style="width:16px; height:16px; vertical-align:middle;">',
        whatsapp: '<img src="/static/images/whatsapp-logo.svg" alt="WhatsApp" style="width:16px; height:16px; vertical-align:middle;">'
    };
    return icons[platform] || platform.toUpperCase();
}

function formatDate(dateString) {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDateTimeLocal(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}
