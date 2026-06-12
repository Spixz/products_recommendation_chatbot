"use client";

import { type InstaQLEntity } from "@instantdb/react";
import { type AppSchema } from "@/instant.schema";

export type Article = InstaQLEntity<
  AppSchema,
  "articles",
  {},
  undefined,
  true
>;

export type ArticleStatus = "just_added" | "extracting_infos" | "process_done";

export type ArticleFiltersState = {
  category: "" | "irc" | "adl";
  status: "" | ArticleStatus;
  onlyErrors: boolean;
};

export const defaultArticleFilters: ArticleFiltersState = {
  category: "",
  status: "",
  onlyErrors: false,
};
