import { useEffect, useState } from 'react';

import { isSupabaseConfigured, supabase } from '../lib/supabase';

const COLUMNS = 'id, title, description, content, tech_stack, detail_url, github_url, thumbnail_url, sort_order';

/** 한 번 불러온 목록을 재사용해서 목록 ↔ 상세 페이지 이동 시 다시 요청하지 않습니다. */
let cachedRequest = null;

/**
 * 게시된 프로젝트 목록을 sort_order 순으로 불러옵니다. (RLS 가 is_published = true 만 허용)
 * @returns {Promise<object[]>}
 */
function loadProjects() {
  if (!cachedRequest) {
    cachedRequest = supabase
      .from('projects')
      .select(COLUMNS)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true })
      .then(({ data, error }) => {
        if (error) throw error;
        return data;
      })
      .catch((error) => {
        cachedRequest = null; // 실패하면 다음 방문 때 다시 시도
        throw error;
      });
  }
  return cachedRequest;
}

/**
 * 프로젝트 목록 조회 훅
 * @returns {{ projects: object[], isLoading: boolean, errorText: string, isEnabled: boolean }}
 */
export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let isActive = true;
    loadProjects()
      .then((data) => {
        if (isActive) setProjects(data);
      })
      .catch(() => {
        if (isActive) setErrorText('프로젝트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });
    return () => {
      isActive = false;
    };
  }, []);

  return { projects, isLoading, errorText, isEnabled: isSupabaseConfigured };
}

/**
 * 프로젝트 하나 조회 훅 (목록 캐시에서 찾습니다)
 * @param {string|number} id
 * @returns {{ project: object|null, isLoading: boolean, errorText: string }}
 */
export function useProject(id) {
  const { projects, isLoading, errorText } = useProjects();
  const project = projects.find((item) => String(item.id) === String(id)) ?? null;
  return { project, isLoading, errorText };
}
