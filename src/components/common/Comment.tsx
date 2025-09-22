import React, { useState, useEffect, useRef } from 'react';
import { TextField, Button, Typography, Box, CircularProgress, Paper, List, ListItem, ListItemAvatar, Avatar, ListItemText, ListItemButton } from '@mui/material';
import CommentIcon from '@mui/icons-material/Comment';
import CommentService, { Comment as CommentType } from '../../services/CommentService';
import { useToast } from './Toaster';
import UserService, { UserSummary } from '../../services/UserService';
import {renderCommentText} from './RenderCommentText';
import "../../styles/Comment.css"

interface CommentProps {
  canvasId: string;
}

export default function Comment({ canvasId }: CommentProps) {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionAnchor, setMentionAnchor] = useState<{ x: number; y: number } | null>(null);
  const [mentionQuery, setMentionQuery] = useState('');
  const [mentionUsers, setMentionUsers] = useState<UserSummary[]>([]);
  const [taggedUserIds, setTaggedUserIds] = useState<string[]>([]);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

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
      const comment = await CommentService.createComment(
        canvasId,
        newComment.trim(),
        taggedUserIds // pass ids
      );
  
      setComments(prev => [...prev, comment]);
      setNewComment('');
      setTaggedUserIds([]); // reset after submit
      showSuccess('Comment added successfully');
      loadComments();
    } catch (error) {
      console.error('Failed to add comment:', error);
      showError('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };
  

  // Mention: load initial users
  useEffect(() => {
    if (!mentionOpen) return;
    let active = true;
    (async () => {
      try {
        const users = await UserService.search(mentionQuery || undefined);
        if (active) setMentionUsers(users.slice(0, 10));
      } catch (e) {
        // ignore
      }
    })();
    return () => { active = false; };
  }, [mentionOpen, mentionQuery]);

  // Detect @ and control dropdown
  const handleChangeComment = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNewComment(value);

    const selectionStart = (e.target as HTMLTextAreaElement).selectionStart || value.length;
    const uptoCursor = value.slice(0, selectionStart);
    const match = /(^|\s)@([\w-]*)$/.exec(uptoCursor);
    if (match) {
      setMentionOpen(true);
      setMentionQuery(match[2]);

      // position dropdown under the textarea caret (approx)
      const rect = (e.target as HTMLTextAreaElement).getBoundingClientRect();
      // position above the input
      setMentionAnchor({ x: rect.left + 8, y: rect.top });
    } else {
      setMentionOpen(false);
      setMentionQuery('');
    }
  };

  const insertMention = (user: UserSummary) => {
    if (!inputRef.current) return;
    const el = inputRef.current;
    const value = newComment;
    const cursor = el.selectionStart || value.length;
    const uptoCursor = value.slice(0, cursor);
    const afterCursor = value.slice(cursor);
  
    // insert @username into text
    const replaced = uptoCursor.replace(/(^|\s)@([\w-]*)$/, `$1@${user.name} `);
    const next = replaced + afterCursor;
  
    setNewComment(next);
  
    // track userId
    setTaggedUserIds(prev => prev.includes(user.id) ? prev : [...prev, user.id]);
  
    setMentionOpen(false);
    setMentionQuery('');
  
    // restore focus and move caret
    requestAnimationFrame(() => {
      el.focus();
      const newPos = replaced.length;
      el.setSelectionRange(newPos, newPos);
    });
  };
  

  const formatTime = (dateLike: any) => {
    const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
    return d.toLocaleString('en-US', {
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
              <div className="comment-author">{(comment as any).user?.name || 'Anonymous'}</div>
              <p className="comment-text">{renderCommentText(comment as any)}</p>
              <div className="comment-time">{formatTime(comment.createdAt)}</div>
            </div>
          ))
        )}
      </div>

      <div className="add-comment" style={{ position: 'relative' }}>
        <TextField
          multiline
          rows={3}
          placeholder="Add a comment..."
          value={newComment}
          onChange={handleChangeComment}
          variant="outlined"
          size="small"
          inputRef={inputRef}
        />
        {mentionOpen && mentionAnchor && (
          <Paper elevation={4} sx={{ position: 'fixed', top: mentionAnchor.y, left: mentionAnchor.x, zIndex: 1300, maxHeight: 240, overflowY: 'auto', minWidth: 240, transform: 'translateY(-100%) translateY(-8px)' }}>
            <List dense>
              {mentionUsers.map((u) => (
                <ListItem key={u.id} disablePadding>
                  <ListItemButton onClick={() => insertMention(u)}>
                    <ListItemAvatar>
                      <Avatar src={u.avatarUrl}>{u.name.charAt(0)}</Avatar>
                    </ListItemAvatar>
                    <ListItemText primary={u.name} secondary={u.id} />
                  </ListItemButton>
                </ListItem>
              ))}
              {mentionUsers.length === 0 && (
                <ListItem>
                  <ListItemText primary="No users found" />
                </ListItem>
              )}
            </List>
          </Paper>
        )}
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
