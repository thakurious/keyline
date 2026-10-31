import type { ReactNode } from 'react';

export type IconName = 'play' | 'pause' | 'restart' | 'loop' | 'metronome' | 'sliders' | 'lock' | 'check' | 'star' | 'flame' | 'trophy' | 'piano' | 'map' | 'target' | 'chart' | 'home' | 'ear' | 'upload' | 'midi' | 'chevronRight' | 'chevronDown' | 'snow' | 'note' | 'clock' | 'layers' | 'sparkle' | 'book' | 'download' | 'volume';
export type NoteRole = 'root' | 'third' | 'fifth' | 'seventh' | 'ext' | 'melody';
export type Tier = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum';
type Option = string | { value: string; label: string };

export interface IconProps { name: IconName; size?: number; label?: string; className?: string }
export interface ButtonProps { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; icon?: IconName; iconRight?: IconName; label?: string; disabled?: boolean; onClick?: () => void; children?: ReactNode }
export interface BadgeProps { tone?: 'neutral' | 'brass' | 'sky' | 'success' | 'warning' | 'danger'; icon?: IconName; children: ReactNode }
export interface PanelProps { eyebrow?: ReactNode; title?: ReactNode; actions?: ReactNode; tone?: 'default' | 'raised' | 'inset'; children?: ReactNode }
export interface ProgressBarProps { value: number; max?: number; label?: ReactNode; showValue?: boolean; valueText?: string; tone?: 'brass' | 'sky' | 'success' | 'warning' }
export interface ProgressRingProps { value: number; max?: number; label?: string; valueText?: string; size?: number; stroke?: number }
export interface SegmentedControlProps { options: Option[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; label?: string }
export interface SwitchProps { checked?: boolean; defaultChecked?: boolean; onChange?: (v: boolean) => void; label?: ReactNode; id?: string }
export interface SliderProps { min?: number; max?: number; step?: number; value?: number; defaultValue?: number; onChange?: (v: number) => void; label: ReactNode; id?: string; format?: (v: number) => string; ticks?: string[] }
export interface SelectProps { options: Option[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; label?: ReactNode; id?: string }
export interface StatTileProps { label: ReactNode; value: ReactNode; unit?: string; delta?: string; trend?: number[] }
export interface SidebarItem { id: string; label: string; icon: IconName; group?: string; count?: number }
export interface SidebarProps { items: SidebarItem[]; active?: string; defaultActive?: string; onSelect?: (id: string) => void; footer?: ReactNode }
export interface DeviceChipProps { name?: string; keys?: 25 | 32 | 37 | 49 | 61 | 76 | 88 | number; octave?: number; connected?: boolean }
export interface KeyState { role?: NoteRole; status?: 'target' | 'held' | 'correct' | 'wrong'; finger?: 1 | 2 | 3 | 4 | 5; label?: string }
/** low and high are MIDI note numbers of white keys. */
export interface KeyboardProps { low?: number; high?: number; keys?: Record<number, KeyState>; labels?: 'c' | 'all' | 'active' | 'none'; middleC?: 3 | 4 | 5; playable?: [number, number]; height?: number; ariaLabel?: string }
export interface LaneNote { midi: number; start: number; dur: number; role?: NoteRole; state?: 'upcoming' | 'active' | 'hit' | 'missed' | 'ghost'; label?: string }
export interface NoteLaneProps { low?: number; high?: number; notes: LaneNote[]; at?: number; height?: number; pxPerBeat?: number; beatsPerBar?: number; showBars?: boolean; hitLine?: boolean }
export interface PlaySurfaceProps { low?: number; high?: number; notes: LaneNote[]; at?: number; keys?: Record<number, KeyState>; labels?: KeyboardProps['labels']; middleC?: 3 | 4 | 5; playable?: [number, number]; laneHeight?: number; keyboardHeight?: number; pxPerBeat?: number; beatsPerBar?: number; hud?: ReactNode }
export interface ChordReadoutProps { name: string; numeral?: string; keyName?: string; notes?: { degree: string; name: string; role: NoteRole }[]; mood?: string }
export interface JudgementProps { grade: 'perfect' | 'good' | 'early' | 'late' | 'soft' | 'hard' | 'miss' | 'wrong'; detail?: string; word?: string }
export interface StarRatingProps { stars: number; max?: number; size?: number }
export interface MasteryBadgeProps { tier: Tier; label?: string }
export interface LevelBarProps { level: number; rank: string; nextRank?: string; xp: number; next: number }
export interface StreakProps { days: number; best?: number; week?: ('done' | 'frozen' | 'today' | null)[] }
export interface AchievementCardProps { title: string; description: string; tier?: Exclude<Tier, 'none'>; icon?: IconName; unlocked?: boolean; progress?: [number, number]; date?: string }
export interface LessonNodeProps { title: string; number?: string; state?: 'mastered' | 'complete' | 'current' | 'available' | 'locked' | 'hardware'; kind?: 'lesson' | 'cue' | 'review'; stars?: number; minutes?: number; detail?: string; requires?: string | number; onClick?: () => void }
export interface CuePass { name: string; instrument?: string; status?: 'done' | 'current'; stars?: number }
export interface CueCardProps { title: string; eyebrow?: string; scene?: string; tags?: string[]; passes: CuePass[]; reward?: string; action?: string; onStart?: () => void }
export interface MasteryHeatmapProps { rows: string[]; cols: string[]; values: number[][]; legend?: boolean }

export declare function Icon(p: IconProps): JSX.Element;
export declare function Button(p: ButtonProps): JSX.Element;
export declare function Badge(p: BadgeProps): JSX.Element;
export declare function Panel(p: PanelProps): JSX.Element;
export declare function ProgressBar(p: ProgressBarProps): JSX.Element;
export declare function ProgressRing(p: ProgressRingProps): JSX.Element;
export declare function SegmentedControl(p: SegmentedControlProps): JSX.Element;
export declare function Switch(p: SwitchProps): JSX.Element;
export declare function Slider(p: SliderProps): JSX.Element;
export declare function Select(p: SelectProps): JSX.Element;
export declare function StatTile(p: StatTileProps): JSX.Element;
export declare function Sidebar(p: SidebarProps): JSX.Element;
export declare function DeviceChip(p: DeviceChipProps): JSX.Element;
export declare function Keyboard(p: KeyboardProps): JSX.Element;
export declare function NoteLane(p: NoteLaneProps): JSX.Element;
export declare function PlaySurface(p: PlaySurfaceProps): JSX.Element;
export declare function ChordReadout(p: ChordReadoutProps): JSX.Element;
export declare function Judgement(p: JudgementProps): JSX.Element;
export declare function StarRating(p: StarRatingProps): JSX.Element;
export declare function MasteryBadge(p: MasteryBadgeProps): JSX.Element;
export declare function LevelBar(p: LevelBarProps): JSX.Element;
export declare function Streak(p: StreakProps): JSX.Element;
export declare function AchievementCard(p: AchievementCardProps): JSX.Element;
export declare function LessonNode(p: LessonNodeProps): JSX.Element;
export declare function CueCard(p: CueCardProps): JSX.Element;
export declare function MasteryHeatmap(p: MasteryHeatmapProps): JSX.Element;
