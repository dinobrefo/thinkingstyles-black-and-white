import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Assessment } from '../types';
import { getUserAssessments, getUserReflections } from '../utils/storage';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BookOpen, FileText, TrendingUp, LogOut, Eye } from 'lucide-react';
import { AssessmentTaking } from './AssessmentTaking';
import { AssessmentReport } from './AssessmentReport';

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

export function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [activeAssessment, setActiveAssessment] = useState<'kolb' | 'sternberg' | 'dual-process' | null>(null);
  const [viewingReport, setViewingReport] = useState<Assessment | null>(null);

  useEffect(() => {
    loadAssessments();
  }, [user.id]);

  const loadAssessments = () => {
    const userAssessments = getUserAssessments(user.id);
    setAssessments(userAssessments);
  };

  const hasCompletedAssessment = (type: 'kolb' | 'sternberg' | 'dual-process') => {
    return assessments.some(a => a.type === type);
  };

  const getLatestAssessment = (type: 'kolb' | 'sternberg' | 'dual-process') => {
    return assessments.filter(a => a.type === type).sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    )[0];
  };

  const handleAssessmentComplete = (assessment: Assessment) => {
    loadAssessments();
    setActiveAssessment(null);
    setViewingReport(assessment);
  };

  const getTrendData = () => {
    const kolbAssessments = assessments.filter(a => a.type === 'kolb').sort((a, b) => 
      new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    );

    return kolbAssessments.map(a => ({
      date: new Date(a.completedAt).toLocaleDateString(),
      CE: a.score.kolb?.scores.CE || 0,
      RO: a.score.kolb?.scores.RO || 0,
      AC: a.score.kolb?.scores.AC || 0,
      AE: a.score.kolb?.scores.AE || 0,
    }));
  };

  if (activeAssessment) {
    return (
      <AssessmentTaking
        userId={user.id}
        type={activeAssessment}
        onComplete={handleAssessmentComplete}
        onCancel={() => setActiveAssessment(null)}
      />
    );
  }

  if (viewingReport) {
    return (
      <AssessmentReport
        assessment={viewingReport}
        userName={user.name}
        onBack={() => setViewingReport(null)}
      />
    );
  }

  const trendData = getTrendData();
  const reflections = getUserReflections(user.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl">Welcome, {user.name}</h1>
            <p className="text-sm text-muted-foreground">
              {user.educationLevel} Student
            </p>
          </div>
          <Button variant="outline" onClick={onLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Kolb's Learning Cycle
              </CardTitle>
              <CardDescription>
                Discover your learning style preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasCompletedAssessment('kolb') ? (
                <>
                  <Badge variant="secondary">Completed</Badge>
                  <div className="space-y-2">
                    <Button 
                      className="w-full" 
                      variant="outline"
                      onClick={() => setViewingReport(getLatestAssessment('kolb'))}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Report
                    </Button>
                    <Button 
                      className="w-full"
                      onClick={() => setActiveAssessment('kolb')}
                    >
                      Retake Assessment
                    </Button>
                  </div>
                </>
              ) : (
                <Button 
                  className="w-full"
                  onClick={() => setActiveAssessment('kolb')}
                >
                  Start Assessment
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Sternberg's Triarchic Theory
              </CardTitle>
              <CardDescription>
                Understand your thinking style
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasCompletedAssessment('sternberg') ? (
                <>
                  <Badge variant="secondary">Completed</Badge>
                  <div className="space-y-2">
                    <Button 
                      className="w-full" 
                      variant="outline"
                      onClick={() => setViewingReport(getLatestAssessment('sternberg'))}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Report
                    </Button>
                    <Button 
                      className="w-full"
                      onClick={() => setActiveAssessment('sternberg')}
                    >
                      Retake Assessment
                    </Button>
                  </div>
                </>
              ) : (
                <Button 
                  className="w-full"
                  onClick={() => setActiveAssessment('sternberg')}
                >
                  Start Assessment
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Dual Process Theory
              </CardTitle>
              <CardDescription>
                Learn how you make decisions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasCompletedAssessment('dual-process') ? (
                <>
                  <Badge variant="secondary">Completed</Badge>
                  <div className="space-y-2">
                    <Button 
                      className="w-full" 
                      variant="outline"
                      onClick={() => setViewingReport(getLatestAssessment('dual-process'))}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Report
                    </Button>
                    <Button 
                      className="w-full"
                      onClick={() => setActiveAssessment('dual-process')}
                    >
                      Retake Assessment
                    </Button>
                  </div>
                </>
              ) : (
                <Button 
                  className="w-full"
                  onClick={() => setActiveAssessment('dual-process')}
                >
                  Start Assessment
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {trendData.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Your Learning Style Trends
              </CardTitle>
              <CardDescription>
                Track how your learning preferences change over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="CE" stroke="#ef4444" name="Concrete Experience" />
                    <Line type="monotone" dataKey="RO" stroke="#3b82f6" name="Reflective Observation" />
                    <Line type="monotone" dataKey="AC" stroke="#10b981" name="Abstract Conceptualization" />
                    <Line type="monotone" dataKey="AE" stroke="#f59e0b" name="Active Experimentation" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {reflections.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Your Reflections
              </CardTitle>
              <CardDescription>
                Review your past reflections and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reflections.slice(0, 3).map(reflection => (
                  <div key={reflection.id} className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">
                      {new Date(reflection.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm">{reflection.content}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
