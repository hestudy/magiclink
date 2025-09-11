export interface User {
  id: string
  email: string
  name?: string
  createdAt: Date
  updatedAt: Date
}

export interface Bookmark {
  id: string
  url: string
  title: string
  description?: string
  userId: string
  createdAt: Date
  updatedAt: Date
}