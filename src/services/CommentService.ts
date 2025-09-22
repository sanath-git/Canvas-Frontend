import api from "../api/api";

export interface Comment {
  id: string;
  text: string;
  canvasId: string;
  createdAt: Date;
}

class CommentService {
  getCommentsByCanvasId = async (canvasId: string): Promise<Comment[]> => {
    const { data } = await api.get(`/comments/canvas/${canvasId}`);
    return data;
  };

  createComment = async (canvasId: string, text: string): Promise<Comment> => {
    const { data } = await api.post("/comments", {
      text,
      canvasId
    });
    return data;
  };
}

export default new CommentService();
