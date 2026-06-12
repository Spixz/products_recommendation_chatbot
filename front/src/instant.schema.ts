// Docs: https://www.instantdb.com/docs/modeling-data

import { i } from "@instantdb/react";

const _schema = i.schema({
  entities: {
    articles: i.entity({
      product_url: i.string().unique(),
      reference: i.string().unique(),
      filehash: i.string().unique(),
      category: i.string().indexed(), // irc, adl
      status: i.string(), //just_added, extracting_infos, process_done
      createdAt: i.date().indexed(),
      title: i.string().optional(),
      authors: i.string().optional(),
      error: i.json().optional(),
    })
  },
});

// This helps TypeScript display nicer intellisense
type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema { }
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
