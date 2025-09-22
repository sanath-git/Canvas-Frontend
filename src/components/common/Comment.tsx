import React, { useState, useEffect } from 'react';
import { TextField, Button, Typography, Box, CircularProgress } from '@mui/material';
import CommentIcon from '@mui/icons-material/Comment';
import CommentService, { Comment as CommentType } from '../../services/CommentService';
import { useToast } from './Toaster';

interface CommentProps {
  canvasId: string;
}

export default function Comment({ canvasId }: CommentProps) {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    loadComments();
  }, [canvasId]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const fetchedComments = await CommentService.getCommentsByCanvasId(canvasId);
      setComments(fetchedComments);
    } catch (error) {
      console.error('Failed to load comments:', error);
      showError('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      const comment = await CommentService.createComment(canvasId, newComment.trim()
      );
      
      setComments(prev => [...prev, comment]);
      setNewComment('');
      showSuccess('Comment added successfully');
      loadComments();
    } catch (error) {
      console.error('Failed to add comment:', error);
      showError('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <div className="comments-section">
      <div className="comments-header">
        <Typography variant="h6" className="comments-title">
          <CommentIcon sx={{ marginRight: 1, verticalAlign: 'middle' }} />
          Comments
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {comments.length} comment{comments.length !== 1 ? 's' : ''}
        </Typography>
      </div>

      <div className="comments-list">
        {comments.length === 0 ? (
          <Box 
            display="flex" 
            flexDirection="column" 
            alignItems="center" 
            justifyContent="center" 
            height="200px"
            color="text.secondary"
          >
            <CommentIcon sx={{ fontSize: 48, marginBottom: 2, opacity: 0.5 }} />
            <Typography variant="body1" color="text.secondary">
              No comments yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Be the first to add a comment!
            </Typography>
          </Box>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="comment-item">
              <div className="comment-author">{comment.user.name}</div>
              <p className="comment-text">{comment.text}</p>
              <div className="comment-time">{formatTime(comment.createdAt)}</div>
            </div>
          ))
        )}
      </div>

      <div className="add-comment">
        <TextField
          multiline
          rows={3}
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          variant="outlined"
          size="small"
        />
        <Button
          variant="contained"
          onClick={handleAddComment}
          disabled={!newComment.trim() || submitting}
          size="small"
        >
          {submitting ? 'Adding...' : 'Add Comment'}
        </Button>
      </div>
    </div>
  );
}
