export type TrackingResult = {
  trackingCode: string;
  status: string;
  updatedAt: string;
  service?: string;
  details?: string;
};

export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string[]>;
  trackingCode?: string;
  trackingResult?: TrackingResult;
};

export const initialActionState: ActionState = { status: "idle" };
