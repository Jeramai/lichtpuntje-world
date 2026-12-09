import { DefaultScheduler } from "ts-fsrs";

const create = () => DefaultScheduler({ version: "FSRS-7", enableFuzz: true });

let scheduler: ReturnType<typeof create> | undefined;
export const schedule = () => (scheduler ??= create());

export type FsrsCard = ReturnType<Awaited<ReturnType<typeof create>>["newCard"]>;
