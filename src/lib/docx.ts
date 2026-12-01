import { Packer } from 'docx'
import { saveAs } from 'file-saver'
import type { ComposedDoc } from './compose'
import { buildDocx } from './docxBuild'

export async function exportDocx(doc: ComposedDoc, filename: string) {
  const blob = await Packer.toBlob(buildDocx(doc))
  saveAs(blob, filename.endsWith('.docx') ? filename : filename + '.docx')
}
