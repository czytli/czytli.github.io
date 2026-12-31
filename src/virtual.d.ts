declare module "virtual:readings" {
  const summaries: import("./domain/reading.ts").ReadingSummary[];
  export default summaries;
}
