// An outline says little where only a few scattered or roughly drawn places are
// mapped, or none at all. Something these people made stands there instead.
export const made: Record<string, string> = {
  greece: 'met-248902',
  britain: 'oi-5d2877fbd6840887',
  indus: 'met-324062',
  olmec: 'oi-5fd4bffa1a87dcb2',
  teo: 'met-310647',
  nazca: 'cma-100122',
  rapa: 'oi-26114700c478694c',
}
// Their lands lie oceans apart. The largest of them fills the frame.
export const strewn = ['spain', 'napoleon']
// Whether an outline alone would tell little about these people.
export const scattered = (id: string) =>
  id in made || strewn.includes(id) || id === 'carthage'
