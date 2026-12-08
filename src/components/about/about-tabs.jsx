import { useState } from 'react'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import FormControlLabel from '@mui/material/FormControlLabel'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { usePortfolio } from '../../hooks/use-portfolio'

/**
 * 탭 하나의 내용 (보기 모드 ↔ 수정 모드)
 * - 저장하면 Context 데이터가 바뀌고, 홈 탭 About Me 요약에도 바로 반영됩니다.
 * - 부모에서 key={section.id} 로 그려서, 탭을 바꾸면 수정 중이던 내용이 초기화됩니다.
 */
function SectionPanel({ section, onSave }) {
  const [draft, setDraft] = useState(null) // null 이면 보기 모드

  const startEdit = () => setDraft({ content: section.content, showInHome: section.showInHome })
  const handleSave = () => {
    onSave(section.id, { content: draft.content.trim(), showInHome: draft.showInHome })
    setDraft(null)
  }

  return (
    <Box
      role="tabpanel"
      id={`about-panel-${section.id}`}
      aria-labelledby={`about-tab-${section.id}`}
      sx={{ px: { xs: 3, sm: 5 }, py: { xs: 4, sm: 5 } }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', mb: 3 }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
          <Typography variant="h3" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' }, color: 'var(--color-text-primary)' }}>
            {section.title}
          </Typography>
          {section.showInHome && (
            <Chip
              size="small"
              icon={<HomeOutlinedIcon />}
              label="홈에도 소개돼요"
              sx={{ bgcolor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontWeight: 700, '& .MuiChip-icon': { color: 'inherit' } }}
            />
          )}
        </Stack>
        {!draft && (
          <Button variant="outlined" size="small" startIcon={<EditOutlinedIcon />} onClick={startEdit}>
            수정
          </Button>
        )}
      </Stack>

      {draft ? (
        <Stack spacing={2}>
          <TextField
            label={`${section.title} 내용`}
            value={draft.content}
            onChange={(event) => setDraft((prev) => ({ ...prev, content: event.target.value }))}
            multiline
            minRows={6}
            fullWidth
            autoFocus
            helperText="빈 줄을 넣으면 문단이 나뉘어요. 홈 화면에는 앞부분 100자가 요약으로 나와요."
          />
          <FormControlLabel
            control={
              <Switch
                checked={draft.showInHome}
                onChange={(event) => setDraft((prev) => ({ ...prev, showInHome: event.target.checked }))}
              />
            }
            label="홈 화면에 표시"
          />
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            <Button onClick={() => setDraft(null)}>취소</Button>
            <Button variant="contained" onClick={handleSave}>
              저장
            </Button>
          </Stack>
        </Stack>
      ) : section.content ? (
        // 빈 줄(\n\n)을 기준으로 문단을 나눠서 보여줍니다
        section.content.split(/\n\s*\n/).map((paragraph, i) => (
          <Typography
            key={i}
            sx={{
              color: 'var(--color-text-secondary)',
              fontSize: { xs: 16, sm: 17 },
              lineHeight: 1.9,
              maxWidth: 680,
              wordBreak: 'keep-all',
              whiteSpace: 'pre-line',
              '& + &': { mt: 2 },
            }}
          >
            {paragraph}
          </Typography>
        ))
      ) : (
        <Typography sx={{ color: 'var(--color-text-muted)' }}>아직 내용이 없어요. &apos;수정&apos;을 눌러 작성해 보세요.</Typography>
      )}
    </Box>
  )
}

/**
 * About Me 콘텐츠 섹션을 탭으로 보여줍니다. (모바일에서는 탭이 가로 스크롤)
 */
function AboutTabs() {
  const { aboutMeData, updateSection } = usePortfolio()
  const { sections } = aboutMeData
  const [activeId, setActiveId] = useState(sections[0]?.id)
  const active = sections.find((section) => section.id === activeId) ?? sections[0]

  if (!active) return null

  return (
    <Card>
      <Tabs
        value={active.id}
        onChange={(_, id) => setActiveId(id)}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label="About Me 콘텐츠"
        sx={{
          px: { xs: 1, sm: 3 },
          borderBottom: '1px solid var(--color-border)',
          '& .MuiTab-root': {
            minHeight: 56,
            fontSize: { xs: 15, sm: 16 },
            fontWeight: 700,
            color: 'var(--color-text-secondary)',
          },
          '& .MuiTab-root.Mui-selected': { color: 'var(--color-text-primary)' },
          '& .MuiTabs-indicator': { height: 4, borderRadius: 2, bgcolor: 'var(--pastel-sky)' },
        }}
      >
        {sections.map((section) => (
          <Tab
            key={section.id}
            value={section.id}
            label={section.title}
            id={`about-tab-${section.id}`}
            aria-controls={`about-panel-${section.id}`}
          />
        ))}
      </Tabs>

      <SectionPanel key={active.id} section={active} onSave={updateSection} />
    </Card>
  )
}

export default AboutTabs
