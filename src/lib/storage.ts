import { supabase } from '@/supabaseClient';

export interface UploadResult {
  url: string;
  path: string;
}

/**
 * Supabase Storage에 파일 업로드
 * @param bucket 버킷 이름
 * @param file 업로드할 파일
 * @param folder 파일을 저장할 폴더 경로 (예: 'profiles', 'posts')
 * @param fileName 파일명 (옵션, 없으면 자동 생성)
 * @returns 업로드된 파일의 URL과 경로
 */
export const uploadToSupabase = async (
  bucket: string,
  file: File,
  folder: string,
  fileName?: string
): Promise<UploadResult> => {
  try {
    // 디버깅: 환경 변수 확인
    console.log('=== Supabase Storage Upload Debug ===');
    console.log('Bucket name:', bucket);
    console.log('File name:', file.name);
    console.log('File size:', file.size, 'bytes');
    console.log('File type:', file.type);
    console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log('Supabase Key exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    
    // 버킷 목록 확인 (에러가 나도 계속 진행)
    try {
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
      if (bucketsError) {
        console.warn('⚠️ Error listing buckets (may not have permission):', bucketsError);
      } else {
        console.log('✅ Available buckets:', buckets?.map(b => b.name) || []);
        const bucketExists = buckets?.some(b => b.name === bucket);
        if (!bucketExists) {
          console.error(`❌ Bucket "${bucket}" NOT FOUND in available buckets!`);
          console.error('Please create the bucket in Supabase Dashboard:');
          console.error('1. Go to Supabase Dashboard → Storage');
          console.error(`2. Create a bucket named "${bucket}"`);
          console.error('3. Set it to Public');
          console.error('4. Add Storage Policies for INSERT');
        } else {
          console.log(`✅ Bucket "${bucket}" exists!`);
        }
      }
    } catch (listError) {
      console.warn('⚠️ Could not list buckets:', listError);
    }
    
    // 파일명 생성 (없으면 타임스탬프 + 원본 파일명)
    const fileExt = file.name.split('.').pop();
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 15);
    const finalFileName = fileName || `${timestamp}_${randomStr}.${fileExt}`;
    const filePath = `${folder}/${finalFileName}`;
    
    console.log('File path:', filePath);
    console.log('Attempting upload to bucket:', bucket);

    // 파일 업로드
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('=== Upload Error Details ===');
      console.error('Error message:', error.message);
      console.error('Error name:', error.name);
      console.error('Error object:', error);
      console.error('Error JSON:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
      throw new Error(`Upload failed: ${error.message}`);
    }
    
    console.log('Upload successful! Data:', data);

    // Public URL 가져오기
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
    
    console.log('Public URL data:', urlData);

    if (!urlData?.publicUrl) {
      console.error('Failed to get public URL. urlData:', urlData);
      throw new Error('Failed to get public URL');
    }

    console.log('Public URL:', urlData.publicUrl);
    console.log('=== Upload Complete ===');
    
    return {
      url: urlData.publicUrl,
      path: filePath,
    };
  } catch (error: any) {
    console.error('=== Final Error ===');
    console.error('Error type:', typeof error);
    console.error('Error:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * 프로필 이미지 업로드
 */
export const uploadProfileImage = async (
  file: File,
  userId: string
): Promise<UploadResult> => {
  const fileName = `profile_${userId}_${Date.now()}.${file.name.split('.').pop()}`;
  return uploadToSupabase('profiles', file, 'profiles', fileName);
};

/**
 * 게시글 이미지 업로드
 */
export const uploadPostImage = async (
  file: File,
  userId: string
): Promise<UploadResult> => {
  const fileName = `post_${userId}_${Date.now()}.${file.name.split('.').pop()}`;
  return uploadToSupabase('profiles', file, 'posts', fileName);
};

/**
 * 파일 삭제
 */
export const deleteFromSupabase = async (
  bucket: string,
  filePath: string
): Promise<void> => {
  try {
    const { error } = await supabase.storage.from(bucket).remove([filePath]);
    if (error) {
      throw new Error(`Delete failed: ${error.message}`);
    }
  } catch (error: any) {
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

