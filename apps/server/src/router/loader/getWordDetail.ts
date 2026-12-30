import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { db } from "../../db";
import { Book, Cognate, Phrase, Sentence, Synonym, Translation, Word } from "../../db/schema";

const getWordDetailPrepare = db
  .select()
  .from(Word)
  .where(eq(Word.slug, sql.placeholder("wordSlug")))
  .innerJoin(Book, eq(Book.slug, Word.bookSlug))
  .limit(1)
  .prepare("getWordDetail");

const getWordTranslationsPrepare = db
  .select()
  .from(Translation)
  .where(eq(Translation.wordSlug, sql.placeholder("wordSlug")))
  .prepare("getWordDetail.translations");

const getWordPhrasesPrepare = db
  .select()
  .from(Phrase)
  .where(eq(Phrase.wordSlug, sql.placeholder("wordSlug")))
  .prepare("getWordDetail.phrases");

const getWordSentencesPrepare = db
  .select()
  .from(Sentence)
  .where(eq(Sentence.wordSlug, sql.placeholder("wordSlug")))
  .prepare("getWordDetail.sentences");

const getWordSynonymsPrepare = db
  .select()
  .from(Synonym)
  .where(eq(Synonym.wordSlug, sql.placeholder("wordSlug")))
  .prepare("getWordDetail.synonyms");

const getWordCognatesPrepare = db
  .select()
  .from(Cognate)
  .where(eq(Cognate.wordSlug, sql.placeholder("wordSlug")))
  .prepare("getWordDetail.cognates");

export const getWordDetail = p.public
  .input(z.object({ wordSlug: z.string() }))
  .handler(async ({ input: { wordSlug } }) => {
    const [wordRows, translations, phrases, sentences, synonyms, cognates] = await Promise.all([
      getWordDetailPrepare.execute({ wordSlug }),
      getWordTranslationsPrepare.execute({ wordSlug }),
      getWordPhrasesPrepare.execute({ wordSlug }),
      getWordSentencesPrepare.execute({ wordSlug }),
      getWordSynonymsPrepare.execute({ wordSlug }),
      getWordCognatesPrepare.execute({ wordSlug }),
    ]);

    return {
      wordDetail: wordRows[0],
      translations,
      phrases,
      sentences,
      synonyms,
      cognates,
    };
  });
