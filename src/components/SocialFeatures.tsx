import React, { useState, useEffect } from 'react';
import { Users, UserPlus, UserMinus, Heart, MessageCircle, Share2, Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';

interface SocialUser {
  id: string;
  username: string;
  avatar?: string;
  isFollowing: boolean;
  followerCount: number;
  isOnline: boolean;
}

const SocialFeatures: React.FC = () => {
  const { user } = useAuth();
  const [suggestedUsers, setSuggestedUsers] = useState<SocialUser[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    loadSocialData();
  }, []);

  const loadSocialData = async () => {
    // Mock data for demonstration
    setSuggestedUsers([
      {
        id: '1',
        username: 'MusicLover42',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
        isFollowing: false,
        followerCount: 1250,
        isOnline: true
      },
      {
        id: '2',
        username: 'ElectroFan',
        avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
        isFollowing: true,
        followerCount: 890,
        isOnline: false
      },
      {
        id: '3',
        username: 'JazzMaster',
        avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=100',
        isFollowing: false,
        followerCount: 2100,
        isOnline: true
      }
    ]);

    setNotifications([
      {
        id: '1',
        type: 'like',
        message: 'MusicLover42 liked your song "Midnight Dreams"',
        time: '2 hours ago',
        read: false
      },
      {
        id: '2',
        type: 'follow',
        message: 'ElectroFan started following you',
        time: '1 day ago',
        read: false
      },
      {
        id: '3',
        type: 'playlist',
        message: 'JazzMaster added your song to their playlist',
        time: '3 days ago',
        read: true
      }
    ]);
  };

  const handleFollow = async (userId: string) => {
    if (!user) return;

    try {
      await apiService.followUser(user.id, userId);
      setSuggestedUsers(prev => 
        prev.map(u => u.id === userId ? { ...u, isFollowing: true, followerCount: u.followerCount + 1 } : u)
      );
    } catch (error) {
      console.error('Failed to follow user:', error);
    }
  };

  const handleUnfollow = async (userId: string) => {
    if (!user) return;

    try {
      await apiService.unfollowUser(user.id, userId);
      setSuggestedUsers(prev => 
        prev.map(u => u.id === userId ? { ...u, isFollowing: false, followerCount: u.followerCount - 1 } : u)
      );
    } catch (error) {
      console.error('Failed to unfollow user:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notifications */}
      <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Bell className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Notifications</h3>
          {notifications.filter(n => !n.read).length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              {notifications.filter(n => !n.read).length}
            </span>
          )}
        </div>

        <div className="space-y-3">
          {notifications.slice(0, 3).map((notification) => (
            <div key={notification.id} className={`p-3 rounded-lg transition-colors ${
              notification.read ? 'bg-white/5' : 'bg-purple-500/10 border border-purple-500/20'
            }`}>
              <p className="text-white text-sm">{notification.message}</p>
              <p className="text-gray-400 text-xs mt-1">{notification.time}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Users */}
      <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Users className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Suggested Users</h3>
        </div>

        <div className="space-y-3">
          {suggestedUsers.map((suggestedUser) => (
            <div key={suggestedUser.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                    {suggestedUser.avatar ? (
                      <img src={suggestedUser.avatar} alt={suggestedUser.username} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-semibold">
                        {suggestedUser.username.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  {suggestedUser.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-gray-900 rounded-full"></div>
                  )}
                </div>
                <div>
                  <p className="text-white font-medium">{suggestedUser.username}</p>
                  <p className="text-gray-400 text-sm">{suggestedUser.followerCount.toLocaleString()} followers</p>
                </div>
              </div>

              <button
                onClick={() => suggestedUser.isFollowing ? handleUnfollow(suggestedUser.id) : handleFollow(suggestedUser.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all ${
                  suggestedUser.isFollowing
                    ? 'bg-gray-600 text-white hover:bg-gray-700'
                    : 'bg-purple-500 text-white hover:bg-purple-600'
                }`}
              >
                {suggestedUser.isFollowing ? (
                  <>
                    <UserMinus className="w-4 h-4" />
                    <span>Unfollow</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Friend Activity */}
      <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Heart className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Friend Activity</h3>
        </div>

        <div className="space-y-3">
          {[
            {
              id: '1',
              user: 'ElectroFan',
              action: 'liked',
              target: 'Digital Sunset by Neon Lights',
              time: '5 minutes ago'
            },
            {
              id: '2',
              user: 'MusicLover42',
              action: 'created playlist',
              target: 'Weekend Vibes',
              time: '1 hour ago'
            },
            {
              id: '3',
              user: 'JazzMaster',
              action: 'uploaded',
              target: 'Smooth Jazz Evening',
              time: '2 hours ago'
            }
          ].map((activity) => (
            <div key={activity.id} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-semibold">
                  {activity.user.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-white text-sm">
                  <span className="font-medium">{activity.user}</span> {activity.action} {activity.target}
                </p>
                <p className="text-gray-400 text-xs">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SocialFeatures;