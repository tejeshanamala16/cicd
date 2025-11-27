import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { usersAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import '../styles/Profile.css';

const Profile = () => {
  const { userId: profileUserId } = useParams();
  const { userId: currentUserId, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    profile_picture: '',
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getProfile(profileUserId);
      setProfile(response.data);
      setFormData({
        full_name: response.data.full_name || '',
        bio: response.data.bio || '',
        profile_picture: response.data.profile_picture || '',
      });
    } catch (err) {
      setError('Failed to load profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileUserId]);

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await usersAPI.unfollow(profileUserId);
      } else {
        await usersAPI.follow(profileUserId);
      }
      setIsFollowing(!isFollowing);
      fetchProfile();
    } catch (err) {
      console.error('Failed to toggle follow');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await usersAPI.updateProfile(profileUserId, formData);
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      setError('Failed to update profile');
    }
  };

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!profile) return <div className="error-message">{error || 'Profile not found'}</div>;

  const isOwnProfile = parseInt(profileUserId) === parseInt(currentUserId);

  return (
    <div className="profile-container">
      <div className="profile-header">
        {profile.profile_picture && (
          <img src={profile.profile_picture} alt={profile.username} className="profile-picture" />
        )}
        <div className="profile-info">
          <h1>{profile.full_name}</h1>
          <p className="username">@{profile.username}</p>
          <p className="bio">{profile.bio}</p>
          <div className="stats">
            <div className="stat">
              <span className="stat-number">{profile.followers_count}</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="stat">
              <span className="stat-number">{profile.following_count}</span>
              <span className="stat-label">Following</span>
            </div>
          </div>
          {!isOwnProfile && token && (
            <button className="follow-btn" onClick={handleFollow}>
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {isOwnProfile && (
        <div className="edit-profile">
          {editMode ? (
            <form onSubmit={handleUpdateProfile}>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="Full Name"
              />
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Bio"
              ></textarea>
              <input
                type="text"
                value={formData.profile_picture}
                onChange={(e) => setFormData({ ...formData, profile_picture: e.target.value })}
                placeholder="Profile Picture URL"
              />
              <button type="submit">Save</button>
              <button type="button" onClick={() => setEditMode(false)}>Cancel</button>
            </form>
          ) : (
            <button onClick={() => setEditMode(true)}>Edit Profile</button>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;
