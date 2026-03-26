export type LeadPayload = {
  sourceChat: string;
  sourceMessageId: string;
  sourcePermalink?: string;
  author?: string;
  text: string;
};

export type LeadAnalysis = {
  score: number;
  shouldNotify: boolean;
  reason: string;
  suggestedReply: string;
};
