import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../hooks/useNotifications';

export default function Header() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigation = [
    { name: 'Dashboard', href: '/' },
    { name: 'Missions', href: '/projects' },
    { name: 'Issues', href: '/issues' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-pixel-accent';
      case 'in_progress': return 'text-blue-600';
      case 'solved': return 'text-pixel-success';
      case 'acknowledged': return 'text-green-700';
      case 'invalid': return 'text-pixel-text-muted';
      case 'duplicated': return 'text-yellow-600';
      default: return 'text-pixel-text';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-gray-400';
      default: return 'text-pixel-text';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open': return 'Open';
      case 'in_progress': return 'In Progress';
      case 'solved': return 'Solved';
      case 'acknowledged': return 'Acknowledged';
      case 'invalid': return 'Invalid';
      case 'duplicated': return 'Duplicated';
      default: return status;
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'critical': return 'Critical';
      case 'high': return 'High';
      case 'medium': return 'Medium';
      case 'low': return 'Low';
      default: return severity;
    }
  };

  const formatNotificationMessage = (message: string) => {
    // Pattern for status change: "from {status} to {status}"
    const statusChangePattern = /from (open|in_progress|solved|acknowledged|invalid|duplicated) to (open|in_progress|solved|acknowledged|invalid|duplicated)/;
    const statusMatch = message.match(statusChangePattern);

    if (statusMatch) {
      const [fullMatch, fromStatus, toStatus] = statusMatch;
      const parts = message.split(fullMatch);
      return (
        <>
          {parts[0]}
          <span>from </span>
          <span className={`font-bold ${getStatusColor(fromStatus)}`}>{getStatusLabel(fromStatus)}</span>
          <span> to </span>
          <span className={`font-bold ${getStatusColor(toStatus)}`}>{getStatusLabel(toStatus)}</span>
          {parts[1]}
        </>
      );
    }

    // Pattern for severity change: "from {severity} to {severity}"
    const severityChangePattern = /from (low|medium|high|critical) to (low|medium|high|critical)/;
    const severityMatch = message.match(severityChangePattern);

    if (severityMatch) {
      const [fullMatch, fromSeverity, toSeverity] = severityMatch;
      const parts = message.split(fullMatch);
      return (
        <>
          {parts[0]}
          <span>from </span>
          <span className={`font-bold ${getSeverityColor(fromSeverity)}`}>{getSeverityLabel(fromSeverity)}</span>
          <span> to </span>
          <span className={`font-bold ${getSeverityColor(toSeverity)}`}>{getSeverityLabel(toSeverity)}</span>
          {parts[1]}
        </>
      );
    }

    // Pattern for new issue with severity: "new {severity} issue"
    const newIssuePattern = /new (low|medium|high|critical) issue/;
    const newIssueMatch = message.match(newIssuePattern);

    if (newIssueMatch) {
      const [fullMatch, severity] = newIssueMatch;
      const parts = message.split(fullMatch);
      return (
        <>
          {parts[0]}
          <span>new </span>
          <span className={`font-bold ${getSeverityColor(severity)}`}>{getSeverityLabel(severity)}</span>
          <span> issue</span>
          {parts[1]}
        </>
      );
    }

    return message;
  };

  return (
    <header className="relative z-50 bg-pixel-bg-light border-b-4 border-pixel-border">
      <div className="w-4/5 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div>
                <div className="text-2xl font-pixel text-pixel-accent">
                  BountyHunt
                </div>
                <div className="text-pixel-text-muted -mt-1">Tokamak Network</div>
              </div>
            </Link>

            {user && (
              <>
                {/* Desktop Navigation */}
                <nav className="hidden md:flex space-x-2">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`px-5 py-2 text-2xl font-medium transition-all duration-100 flex items-center cursor-pointer ${location.pathname === item.href
                        ? 'text-pixel-accent border-b-2 border-pixel-accent'
                        : 'text-pixel-text hover:text-pixel-accent'
                        }`}
                    >
                      <span>{item.name}</span>
                    </Link>
                  ))}
                </nav>

                {/* Mobile Navigation */}
                <nav className="flex md:hidden space-x-2">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`px-4 py-2 text-2xl font-medium transition-all duration-100 flex items-center cursor-pointer ${location.pathname === item.href
                        ? 'text-pixel-accent border-b-2 border-pixel-accent'
                        : 'text-pixel-text hover:text-pixel-accent'
                        }`}
                    >
                      <span>{item.name.split(' ')[0]}</span>
                    </Link>
                  ))}
                </nav>
              </>
            )}
          </div>

          {user && (
            <div className="flex items-center space-x-4">
              {/* Notification Center */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 hover:bg-pixel-bg transition-colors cursor-pointer"
                >
                  <svg className="w-6 h-6 text-pixel-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-96 bg-pixel-bg-light border-4 border-pixel-border shadow-lg max-h-[500px] overflow-y-auto z-50">
                    <div className="px-4 py-3 border-b-2 border-pixel-border flex justify-between items-center bg-pixel-bg">
                      <h3 className="font-pixel text-pixel-text">Notifications</h3>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-pixel-accent hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-pixel-text-muted">
                        No notifications yet
                      </div>
                    ) : (
                      <div>
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`px-4 py-3 border-b border-pixel-border hover:bg-pixel-bg transition-colors cursor-pointer ${
                              !notification.read ? 'bg-pixel-accent bg-opacity-5' : ''
                            }`}
                            onClick={() => {
                              markAsRead(notification.id);
                              if (notification.related_issue_id) {
                                navigate(`/issues/${notification.related_issue_id}`);
                                setShowNotifications(false);
                              }
                            }}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <p className="text-sm text-pixel-text flex-1">
                                {formatNotificationMessage(notification.message)}
                              </p>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
                                className="ml-2 text-pixel-text-muted hover:text-red-500"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                            <p className="text-xs text-pixel-text-muted">
                              {new Date(notification.created_at).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* User Profile */}
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center space-x-3 px-3 py-2 hover:bg-pixel-bg transition-colors cursor-pointer"
              >
                <img
                  className="h-8 w-8 rounded-full ring-2 ring-pixel-border"
                  src={user.user_metadata?.avatar_url}
                  alt={user.user_metadata?.user_name}
                />
                <div className="hidden sm:block">
                  <div className="font-medium text-pixel-text">
                    {user.user_metadata?.user_name}
                  </div>
                  <div className="text-pixel-text-muted">Hunter</div>
                </div>
              </button>

              {/* Logout Button */}
              <button
                onClick={signOut}
                className="pixel-btn-secondary"
              >
                <span className="hidden sm:inline">Logout</span>
                <span className="sm:hidden">Exit</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}