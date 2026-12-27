
export type Me = {
  id: string;
  email: string;
  role: "mentor" | "student" | "admin";
  approval_status: "not_required" | "pending" | "approved" | "rejected";
};

export type Session = {
  id: string;
  status: "waiting" | "active" | "ended";
  start_time: string;
};

export type Chat = {
  sender_id: string;
  message: string;
  timestamp: string;
};
