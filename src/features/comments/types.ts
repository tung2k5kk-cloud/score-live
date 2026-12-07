export type CommentAuthorProfile = {
  username: string
  role: 'user' | 'mod' | 'admin'
}

export type MatchCommentItem = {
  id: string
  match_id: string
  user_id: string
  content: string
  created_at: string
  profiles: CommentAuthorProfile | null
}
