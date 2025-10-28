/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as achievements from "../achievements.js";
import type * as anonymousPosts from "../anonymousPosts.js";
import type * as auth from "../auth.js";
import type * as channels from "../channels.js";
import type * as conversations from "../conversations.js";
import type * as createAnnouncement from "../createAnnouncement.js";
import type * as emotions from "../emotions.js";
import type * as events from "../events.js";
import type * as http from "../http.js";
import type * as invitations from "../invitations.js";
import type * as leaderboard from "../leaderboard.js";
import type * as members from "../members.js";
import type * as messages from "../messages.js";
import type * as notifications from "../notifications.js";
import type * as points from "../points.js";
import type * as reactions from "../reactions.js";
import type * as task from "../task.js";
import type * as tasks from "../tasks.js";
import type * as upload from "../upload.js";
import type * as users from "../users.js";
import type * as utils from "../utils.js";
import type * as workspaces from "../workspaces.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  achievements: typeof achievements;
  anonymousPosts: typeof anonymousPosts;
  auth: typeof auth;
  channels: typeof channels;
  conversations: typeof conversations;
  createAnnouncement: typeof createAnnouncement;
  emotions: typeof emotions;
  events: typeof events;
  http: typeof http;
  invitations: typeof invitations;
  leaderboard: typeof leaderboard;
  members: typeof members;
  messages: typeof messages;
  notifications: typeof notifications;
  points: typeof points;
  reactions: typeof reactions;
  task: typeof task;
  tasks: typeof tasks;
  upload: typeof upload;
  users: typeof users;
  utils: typeof utils;
  workspaces: typeof workspaces;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
