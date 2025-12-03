import Article from "../models/Article.js";
import slug from "slug";

export const createArticle = async (articleData, userId) => {
  try {
    const articleSlug = slug(articleData.title, { lower: true });

    const article = await Article.create({
      ...articleData,
      slug: articleSlug,
      authorId: userId,
      status: "draft",
    });

    return article;
  } catch (error) {
    throw error;
  }
};

export const getArticles = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = { status: "published" };

    if (filters.category) query.category = filters.category;
    if (filters.featured) query.featured = true;
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const articles = await Article.find(query)
      .populate("authorId", "firstName lastName avatar")
      .skip(skip)
      .limit(limit)
      .sort({ publishedAt: -1 });

    const total = await Article.countDocuments(query);

    return {
      data: articles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getArticleBySlug = async (articleSlug) => {
  try {
    const article = await Article.findOneAndUpdate(
      { slug: articleSlug },
      { $inc: { viewCount: 1 } },
      { new: true }
    ).populate("authorId", "firstName lastName avatar");

    if (!article) throw new Error("Article not found");
    return article;
  } catch (error) {
    throw error;
  }
};

export const updateArticle = async (articleId, updates, userId) => {
  try {
    const article = await Article.findById(articleId);
    if (!article) throw new Error("Article not found");

    if (article.authorId.toString() !== userId) {
      throw new Error("Unauthorized to update this article");
    }

    const allowedFields = [
      "title",
      "content",
      "summary",
      "thumbnail",
      "images",
      "category",
      "tags",
      "featured",
      "seoTitle",
      "seoDescription",
      "seoKeywords",
    ];

    const fieldsToUpdate = {};
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        fieldsToUpdate[field] = updates[field];
      }
    });

    if (updates.title && updates.title !== article.title) {
      fieldsToUpdate.slug = slug(updates.title, { lower: true });
    }

    const updatedArticle = await Article.findByIdAndUpdate(
      articleId,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true,
      }
    );

    return updatedArticle;
  } catch (error) {
    throw error;
  }
};

export const publishArticle = async (articleId) => {
  try {
    const article = await Article.findById(articleId);
    if (!article) throw new Error("Article not found");

    article.status = "published";
    article.publishedAt = new Date();
    await article.save();

    return article;
  } catch (error) {
    throw error;
  }
};

export const deleteArticle = async (articleId, userId) => {
  try {
    const article = await Article.findById(articleId);
    if (!article) throw new Error("Article not found");

    if (article.authorId.toString() !== userId) {
      throw new Error("Unauthorized to delete this article");
    }

    await Article.findByIdAndDelete(articleId);
    return { success: true, message: "Article deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const addCommentToArticle = async (articleId, comment) => {
  try {
    const article = await Article.findById(articleId);
    if (!article) throw new Error("Article not found");

    article.comments.push({
      ...comment,
      createdAt: new Date(),
    });

    await article.save();
    return article;
  } catch (error) {
    throw error;
  }
};

export const approveComment = async (articleId, commentIndex) => {
  try {
    const article = await Article.findById(articleId);
    if (!article) throw new Error("Article not found");

    if (article.comments[commentIndex]) {
      article.comments[commentIndex].status = "approved";
      await article.save();
    }

    return article;
  } catch (error) {
    throw error;
  }
};

export const getFeaturedArticles = async (limit = 5) => {
  try {
    const articles = await Article.find({
      status: "published",
      featured: true,
    })
      .populate("authorId", "firstName lastName avatar")
      .limit(limit)
      .sort({ publishedAt: -1 });

    return articles;
  } catch (error) {
    throw error;
  }
};

export const getRelatedArticles = async (articleId, limit = 5) => {
  try {
    const article = await Article.findById(articleId);
    if (!article) throw new Error("Article not found");

    const relatedArticles = await Article.find({
      _id: { $ne: articleId },
      category: article.category,
      status: "published",
    })
      .populate("authorId", "firstName lastName avatar")
      .limit(limit)
      .sort({ publishedAt: -1 });

    return relatedArticles;
  } catch (error) {
    throw error;
  }
};
