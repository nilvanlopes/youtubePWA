import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface VideoSnippet {
  title: string;
  description: string;
  thumbnails: {
    medium: { url: string };
    high: { url: string };
  };
  channelTitle: string;
  publishedAt: string;
}

export interface VideoId {
  kind: string;
  videoId: string;
}

export interface SearchResult {
  id: VideoId;
  snippet: VideoSnippet;
}

export interface SearchResponse {
  items: SearchResult[];
}

@Injectable({
  providedIn: 'root'
})
export class YoutubeService {
  private apiUrl = 'https://www.googleapis.com/youtube/v3/search';
  private currentVideoIdSubject = new BehaviorSubject<string | null>(null);

  currentVideoId$ = this.currentVideoIdSubject.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * Searches for videos on YouTube.
   * @param query The search query.
   * @returns An Observable of the search results.
   */
  searchVideos(query: string): Observable<SearchResult[]> {
    if (!query.trim()) {
      return of([]);
    }

    const params = {
      part: 'snippet',
      maxResults: '20',
      q: query,
      type: 'video',
      key: environment.youtubeApiKey
    };

    return this.http.get<SearchResponse>(this.apiUrl, { params }).pipe(
      map(response => response.items || []),
      catchError(error => {
        console.error('YouTube API Error:', error);
        return of([]);
      })
    );
  }

  /**
   * Sets the current video ID to be played.
   * @param videoId The ID of the video.
   */
  playVideo(videoId: string) {
    this.currentVideoIdSubject.next(videoId);
  }

  /**
   * Extracts the video ID from a YouTube URL.
   * @param url The YouTube URL.
   * @returns The video ID or null if not found.
   */
  getVideoIdFromUrl(url: string): string | null {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }
}
