import React from "react";
import { Comment as CommentType } from "../../services/CommentService";

/**
 * Render comment.text normally but make any @mention blue.
 * - Splits the text by @mentions and returns JSX with <span> for mentions.
 * - Works for multiple mentions and preserves all other text/spacing.
 */
export const renderCommentText = (comment: CommentType | { text: string } | string) => {
  const text = typeof comment === "string" ? comment : comment?.text ?? "";

  // Return empty string (or null) if nothing
  if (!text) return null;

  // Regex: capture @ followed by letters/numbers/_ . or - (stops at whitespace)
  // You can tweak the character set if you allow other chars in mentions.
  const parts = text.split(/(@[A-Za-z0-9_.-]+)/g);

  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith("@") ? (
          // Inline style guarantees it shows up blue immediately
          <span key={idx} style={{ color: "#1976d2", fontWeight: 600 }}>
            {part}
          </span>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
};
