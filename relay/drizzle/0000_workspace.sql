CREATE TABLE IF NOT EXISTS workspaces(id TEXT PRIMARY KEY, version INTEGER NOT NULL DEFAULT 1);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS reports(workspace TEXT PRIMARY KEY, payload TEXT NOT NULL, updated TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS agents(workspace TEXT NOT NULL, agent_id TEXT NOT NULL, payload TEXT NOT NULL, updated TEXT NOT NULL, PRIMARY KEY(workspace,agent_id));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, workspace TEXT NOT NULL, payload TEXT NOT NULL, updated TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS events_workspace_idx ON events(workspace,id);
