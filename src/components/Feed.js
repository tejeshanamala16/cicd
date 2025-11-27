import React, { useState, useEffect } from 'react';
import { postsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import '../styles/Feed.css';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newPost, setNewPost] = useState('');
  const { userId } = useAuth();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAllPosts();
      setPosts(response.data);
    } catch (err) {
      setError('Failed to load posts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    try {
      await postsAPI.createPost({ content: newPost });
      setNewPost('');
      fetchPosts();
    } catch (err) {
      setError('Failed to create post');
    }
  };

  const handleLike = async (postId, isLiked) => {
    try {
      if (isLiked) {
        await postsAPI.unlikePost(postId);
      } else {
        await postsAPI.likePost(postId);
      }
      fetchPosts();
    } catch (err) {
      console.error('Failed to toggle like');
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Delete this post?')) {
      try {
        await postsAPI.deletePost(postId);
        fetchPosts();
      } catch (err) {
        setError('Failed to delete post');
      }
    }
  };

  if (loading) return <div className="loading">Loading posts...</div>;

  return (
    <div className="feed-container">
      <div className="create-post">
        <h2>Create a Post</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleCreatePost}>
          <textarea
            placeholder="What's on your mind?"
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            rows="4"
          ></textarea>
          <button type="submit">Post</button>
        </form>
      </div>

      <div className="posts-list">
        {posts.length === 0 ? (
          <p>No posts yet. Be the first to post!</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="post-card">
              <div className="post-header">
                <div className="author-info">
                  {post.profile_picture && (
                    <img src={post.profile_picture} alt={post.username} className="avatar" />
                  )}
                  <div>
                    <p className="author-name">{post.full_name}</p>
                    <p className="author-username">@{post.username}</p>
                    <p className="post-time">{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</p>
                  </div>
                </div>
                {userId === post.user_id && (
                  <button className="delete-btn" onClick={() => handleDeletePost(post.id)}>✕</button>
                )}
              </div>

              <div className="post-content">
                <p>{post.content}</p>
                {post.image_url && <img src={post.image_url} alt="Post" className="post-image" />}
              </div>

              <div className="post-actions">
                <button
                  className="like-btn"
                  onClick={() => handleLike(post.id, post.liked)}
                >
                  ❤️ {post.likes_count}
                </button>
                <button className="comment-btn">💬 Comments</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Feed;
