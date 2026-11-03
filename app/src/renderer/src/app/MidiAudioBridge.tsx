import { useEffect } from 'react'
import { audio } from '@/audio/engine'
import { isExpressive } from '@/audio/expressive'
import { onMidi, startMidi } from '@/midi/service'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

/** Starts MIDI, keeps the chosen instrument loaded and plays whatever the player presses. */
export function MidiAudioBridge() {
  const instrument = useSettings((s) => s.instrument)
  const volume = useSettings((s) => s.volume)
  const metronomeVolume = useSettings((s) => s.metronomeVolume)
  const studio = useSettings((s) => s.studio)
  const snapshot = useProgress((s) => s.snapshot)

  useEffect(() => {
    void startMidi()
  }, [])

  useEffect(() => {
    void audio.setInstrument(instrument)
  }, [instrument])

  useEffect(() => {
    audio.setExpressive(isExpressive(instrument, snapshot))
  }, [instrument, snapshot])

  useEffect(() => {
    audio.setStudio(studio.room, studio.mic)
  }, [studio.room, studio.mic])

  useEffect(() => {
    audio.setVolume(volume, metronomeVolume)
  }, [volume, metronomeVolume])

  useEffect(
    () =>
      onMidi((event) => {
        if (event.type === 'noteon') audio.noteOn(event.note, event.velocity)
        else if (event.type === 'noteoff') audio.noteOff(event.note)
        else if (event.type === 'sustain') audio.setSustain(event.on)
        else if (event.type === 'modwheel') audio.setVibrato(event.value)
      }),
    [],
  )

  return null
}
