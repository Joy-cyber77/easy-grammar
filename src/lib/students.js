export async function findOrCreateStudent(client, classCode, name) {
  const cleanCode = String(classCode).trim().toLowerCase();
  const cleanName = String(name).trim();
  if (!cleanCode || !cleanName) throw new Error('반 코드와 이름을 모두 입력하세요.');

  // 같은 (class_code, name)이면 중복 삽입 무시
  const { error: upsertError } = await client
    .from('students')
    .upsert({ class_code: cleanCode, name: cleanName }, { onConflict: 'class_code,name', ignoreDuplicates: true });
  if (upsertError) throw upsertError;

  const { data, error } = await client
    .from('students')
    .select('id, class_code, name')
    .eq('class_code', cleanCode)
    .eq('name', cleanName)
    .single();
  if (error) throw error;
  return data;
}
