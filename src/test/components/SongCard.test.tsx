import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SongCard from '../../components/SongCard';
import { Song } from '../../types';
import { MockMusicProvider } from '../utils/mockMusicContext';

const mockSong: Song = {
  id: '1',
  title: 'Test Song',
  artist: 'Test Artist',
  album: 'Test Album',
  genre: 'Pop',
  duration: 180,
  filePath: 'test.mp3',
  uploadedBy: '1',
  createdAt: new Date(),
  playCount: 100,
  liked: false
};

describe('SongCard', () => {
  const mockFns = {
    play: vi.fn(),
    pause: vi.fn(),
    toggleLike: vi.fn(),
    addToPlaylist: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders song information correctly', () => {
    render(
      <MockMusicProvider mockValues={mockFns}>
        <SongCard song={mockSong} />
      </MockMusicProvider>
    );

    expect(screen.getByText('Test Song')).toBeInTheDocument();
    expect(screen.getByText('Test Artist')).toBeInTheDocument();
    expect(screen.getByText('3:00')).toBeInTheDocument();
  });

  it('plays song when clicked', async () => {
    render(
      <MockMusicProvider mockValues={mockFns}>
        <SongCard song={mockSong} />
      </MockMusicProvider>
    );

    await userEvent.click(screen.getByRole('button'));
    expect(mockFns.play).toHaveBeenCalledWith(mockSong);
  });

  it('shows pause button when song is playing', () => {
    render(
      <MockMusicProvider mockValues={{ ...mockFns, currentSong: mockSong, isPlaying: true }}>
        <SongCard song={mockSong} />
      </MockMusicProvider>
    );

    expect(screen.getByLabelText(/pause/i)).toBeInTheDocument();
  });

  it('displays song index when provided', () => {
    render(
      <MockMusicProvider mockValues={mockFns}>
        <SongCard song={mockSong} showIndex index={5} />
      </MockMusicProvider>
    );

    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('toggles like status when like button clicked', async () => {
    render(
      <MockMusicProvider mockValues={mockFns}>
        <SongCard song={mockSong} />
      </MockMusicProvider>
    );

    const likeButton = screen.getByLabelText(/like/i);
    await userEvent.click(likeButton);
    expect(mockFns.toggleLike).toHaveBeenCalledWith(mockSong.id);
  });
});