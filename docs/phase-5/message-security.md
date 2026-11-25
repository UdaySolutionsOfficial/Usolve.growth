# USolve Connect — Security & Confidentiality

## 1. Row Level Security (RLS) Isolation
- **Conversations**:
  - Associates can ONLY select and view the conversation where `associate_id = auth.uid()`.
  - Admins with `messaging.view_all` can select and manage all conversations.
- **Messages**:
  - Associates can read/insert messages ONLY where `conversation.associate_id = auth.uid()`.
  - Cross-thread eavesdropping is physically impossible at the database engine level.
- **Attachments**:
  - Stored under `message-attachments` bucket in path format: `conversations/{conversation_id}/{filename}`.
  - Storage RLS validates user ownership of the conversation prior to signing read/write URLs.
