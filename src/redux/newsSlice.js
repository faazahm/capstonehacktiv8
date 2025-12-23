import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_KEY = process.env.REACT_APP_API_KEY;
const API_URL = process.env.REACT_APP_API_URL;

export const fetchNews = createAsyncThunk("news/fetchNews", async (query) => {
  const response = await axios.get(`${API_URL}?q=${query}&api-key=${API_KEY}`);
  console.log(response.data.response.docs[0]);
  return response.data.response.docs.map((doc) => {
    let imageUrl = null;
    if (doc.multimedia) {
      if (doc.multimedia.default && doc.multimedia.default.url) {
        imageUrl = doc.multimedia.default.url;
      } else if (Array.isArray(doc.multimedia) && doc.multimedia.length > 0) {
        imageUrl = `https://www.nytimes.com/${doc.multimedia[0].url}`;
      }
    }

    return {
      title: doc.headline.main,
      abstract: doc.abstract,
      url: doc.web_url,
      image: imageUrl,
      saved: false,
    };
  });
});

const newsSlice = createSlice({
  name: "news",
  initialState: {
    articles: [],
    savedArticles: [],
    loading: false,
  },
  reducers: {
    toggleSave: (state, action) => {
      const article = action.payload;
      const isSaved = state.savedArticles.some((a) => a.url === article.url);

      state.savedArticles = isSaved
        ? state.savedArticles.filter((a) => a.url !== article.url)
        : [
            ...state.savedArticles,
            { ...article, saved: true, savedAt: new Date() },
          ];

      state.articles = state.articles.map((a) =>
        a.url === article.url ? { ...a, saved: !isSaved } : a
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNews.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNews.fulfilled, (state, action) => {
        state.articles = action.payload.map((article) => ({
          ...article,
          saved: state.savedArticles.some((saved) => saved.url === article.url),
        }));
        state.loading = false;
      })
      .addCase(fetchNews.rejected, (state) => {
        state.loading = false;
        console.error("Failed to fetch news");
      });
  },
});

export const { toggleSave } = newsSlice.actions;
export default newsSlice.reducer;
