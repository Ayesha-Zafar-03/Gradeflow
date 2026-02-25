const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') })

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

const generatePresignedUrl = async (fileKey, contentType) => {
  console.log('Attempting presign with:')
  console.log('URL:', process.env.SUPABASE_URL)
  console.log('BUCKET:', process.env.SUPABASE_BUCKET)
  console.log('FILE KEY:', fileKey)

  const { data, error } = await supabase.storage
    .from(process.env.SUPABASE_BUCKET)
    .createSignedUploadUrl(fileKey)

  if (error) {
    console.error('Supabase error:', error)
    throw new Error(error.message)
  }
  
  return data.signedUrl
}

const getFileBuffer = async (fileKey) => {
  const { data, error } = await supabase.storage
    .from(process.env.SUPABASE_BUCKET)
    .download(fileKey)

  if (error) throw new Error(error.message)

  const arrayBuffer = await data.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

const getPublicUrl = (fileKey) => {
  const { data } = supabase.storage
    .from(process.env.SUPABASE_BUCKET)
    .getPublicUrl(fileKey)
  return data.publicUrl
}

module.exports = { supabase, generatePresignedUrl, getFileBuffer, getPublicUrl }