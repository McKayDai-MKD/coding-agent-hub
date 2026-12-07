/**
 * Git 类型定义
 */

export interface GitStatus {
  branch: string;
  status: 'clean' | 'dirty' | 'conflict' | 'no_repo';
  ahead: number;
  behind: number;
  staged: string[];
  unstaged: string[];
  untracked: string[];
  conflicts: string[];
}

export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  email: string;
  date: Date;
  filesChanged: number;
}

export interface GitConflict {
  file_path: string;
  conflict_type: 'content' | 'rename' | 'delete_modify';
  status: 'pending' | 'resolved' | 'abandoned';
}