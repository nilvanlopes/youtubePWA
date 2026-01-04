import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { YoutubeService, SearchResult } from './services/youtube.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private youtubeService = inject(YoutubeService);
  private sanitizer = inject(DomSanitizer);

  searchQuery = '';
  searchResults: SearchResult[] = [];
  currentVideoId: string | null = null;
  isLoading = false;

  ngOnInit() {
    this.youtubeService.currentVideoId$.subscribe(id => {
      this.currentVideoId = id;
    });
  }

  onSearch() {
    if (!this.searchQuery.trim()) return;

    // Check if it's a direct link
    const videoId = this.youtubeService.getVideoIdFromUrl(this.searchQuery);
    if (videoId) {
      this.playVideo(videoId);
      return;
    }

    // Otherwise search
    this.isLoading = true;
    this.currentVideoId = null; // Show results, hide player
    this.youtubeService.searchVideos(this.searchQuery).subscribe({
      next: (results) => {
        this.searchResults = results;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        // Optionally handle error
      }
    });
  }

  playVideo(videoId: string) {
    this.youtubeService.playVideo(videoId);
    window.scrollTo(0, 0);
  }

  getSafeUrl(videoId: string): SafeResourceUrl {
    const url = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  closePlayer() {
    this.youtubeService.playVideo(''); // internal hack to clear, or just set null locally if service allows
    // actually service subject takes string|null, but playVideo takes string.
    // Let's just fix local state or improve service. 
    // Service state is "currentVideoIdSubject".
    // I'll just set local state to null? No, better to keep in sync.
    // I'll update service to accept null or just ignore service state for "closing"?
    // The service implementation has `playVideo(videoId: string)`.
    // I will just use local variable for now mostly as the service is simple.
    // Actually, `this.youtubeService.playVideo(null as any)` is an option or update service.
    // I'll just clear local `currentVideoId` since `ngOnInit` subscribes.
    // Wait, if I clear local, next time service emits it might be weird.
    // Let's just handle it in `playVideo` -> passed videoId.
    this.currentVideoId = null; 
  }
}
