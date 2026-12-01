import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import { ACADEMY } from './data/academy'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Learn = lazy(() => import('./pages/Learn'))
const Lesson = lazy(() => import('./pages/Lesson'))
const Build = lazy(() => import('./pages/Build'))
const BuildWorkspace = lazy(() => import('./pages/BuildWorkspace'))
const MasteryHub = lazy(() => import('./pages/MasteryHub'))
const MasteryTopic = lazy(() => import('./pages/MasteryTopic'))
const MasteryMock = lazy(() => import('./pages/MasteryMock'))
const MasteryProject = lazy(() => import('./pages/MasteryProjects'))
const MasteryProjectList = lazy(() => import('./pages/MasteryProjects').then((m) => ({ default: m.MasteryProjectList })))
const Radar = lazy(() => import('./pages/Radar'))
const Roadmap = lazy(() => import('./pages/Roadmap'))
const Academy = lazy(() => import('./pages/Academy'))
const VisualLab = lazy(() => import('./pages/VisualLab'))
const CodingLab = lazy(() => import('./pages/CodingLab'))
const DatabaseLab = lazy(() => import('./pages/DatabaseLab'))
const AuthLab = lazy(() => import('./pages/AuthLab'))
const Projects = lazy(() => import('./pages/Projects'))
const AITeacher = lazy(() => import('./pages/AITeacher'))
const ProjectBuilder = lazy(() => import('./pages/ProjectBuilder'))
const Agents = lazy(() => import('./pages/Agents'))
const Interview = lazy(() => import('./pages/Interview'))
const ClientSimulator = lazy(() => import('./pages/ClientSimulator'))
const Documentation = lazy(() => import('./pages/Documentation'))
const Progress = lazy(() => import('./pages/Progress'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const JsCourse = lazy(() => import('./pages/JsCourse'))
const JsLessonPage = lazy(() => import('./pages/JsLessonPage'))
const JsLessonsSelfTest = lazy(() => import('./pages/JsLessonsSelfTest'))
const JsSelfTest = lazy(() => import('./pages/JsSelfTest'))
const CssSelfTest = lazy(() => import('./pages/CssSelfTest'))
const CssCourse = lazy(() => import('./pages/CssCourse'))
const CssLessonPage = lazy(() => import('./pages/CssLessonPage'))
const HtmlCourse = lazy(() => import('./pages/HtmlCourse'))
const HtmlLessonPage = lazy(() => import('./pages/HtmlLessonPage'))
const Cloud = lazy(() => import('./pages/Cloud'))
const CloudWorkflow = lazy(() => import('./pages/CloudWorkflow'))
const CloudProvider = lazy(() => import('./pages/Cloud').then((m) => ({ default: m.CloudProvider })))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="learn" element={<Learn />} />
        <Route path="learn/:lessonId" element={<Lesson />} />
        <Route path="build" element={<Build />} />
        <Route path="build/:id" element={<BuildWorkspace />} />
        <Route path="interview-mastery" element={<MasteryHub />} />
        <Route path="interview-mastery/mock" element={<MasteryMock />} />
        <Route path="interview-mastery/projects" element={<MasteryProjectList />} />
        <Route path="interview-mastery/projects/:projectId" element={<MasteryProject />} />
        <Route path="interview-mastery/:topicId" element={<MasteryTopic />} />
        <Route path="radar" element={<Radar />} />
        <Route path="roadmap" element={<Roadmap />} />
        {Object.keys(ACADEMY).map((p) => (
          <Route key={p} path={p.slice(1)} element={<Academy path={p} />} />
        ))}
        <Route path="selftest/js" element={<JsSelfTest />} />
        <Route path="selftest/js-lessons" element={<JsLessonsSelfTest />} />
        <Route path="javascript" element={<JsCourse />} />
        <Route path="javascript/:lessonId" element={<JsLessonPage />} />
        <Route path="selftest/css" element={<CssSelfTest />} />
        <Route path="css" element={<CssCourse />} />
        <Route path="css/:lessonId" element={<CssLessonPage />} />
        <Route path="html" element={<HtmlCourse />} />
        <Route path="html/:lessonId" element={<HtmlLessonPage />} />
        <Route path="cloud" element={<Cloud />} />
        <Route path="cloud/hostinger/laravel-vps" element={<CloudWorkflow />} />
        <Route path="cloud/:providerId" element={<CloudProvider />} />
        <Route path="visual-lab" element={<VisualLab />} />
        <Route path="coding-lab" element={<CodingLab />} />
        <Route path="mysql-lab" element={<DatabaseLab />} />
        <Route path="auth-lab" element={<AuthLab />} />
        <Route path="projects" element={<Projects />} />
        <Route path="ai-teacher" element={<AITeacher />} />
        <Route path="project-builder" element={<ProjectBuilder />} />
        <Route path="agents" element={<Agents />} />
        <Route path="interview" element={<Interview />} />
        <Route path="client-simulator" element={<ClientSimulator />} />
        <Route path="documentation" element={<Documentation />} />
        <Route path="progress" element={<Progress />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
