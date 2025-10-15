import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User } from '../types';
import { getAllUsers, getAllAssessments } from '../utils/storage';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Users, LogOut, TrendingUp, BookOpen } from 'lucide-react';

interface TeacherDashboardProps {
  user: User;
  onLogout: () => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function TeacherDashboard({ user, onLogout }: TeacherDashboardProps) {
  const [students, setStudents] = useState<User[]>([]);
  const [classStats, setClassStats] = useState<any>(null);

  useEffect(() => {
    loadClassData();
  }, [user.id]);

  const loadClassData = () => {
    const allUsers = getAllUsers();
    const allAssessments = getAllAssessments();
    
    // For demo, show all students
    const studentUsers = allUsers.filter(u => u.role === 'student');
    setStudents(studentUsers);

    // Calculate statistics
    const kolbDistribution: Record<string, number> = {};
    const sternbergDistribution: Record<string, number> = {};
    const levelDistribution: Record<string, number> = {};

    studentUsers.forEach(student => {
      const studentAssessments = allAssessments.filter(a => a.userId === student.id);
      
      const latestKolb = studentAssessments.filter(a => a.type === 'kolb').sort((a, b) => 
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      )[0];
      
      if (latestKolb?.score.kolb) {
        const style = latestKolb.score.kolb.style;
        kolbDistribution[style] = (kolbDistribution[style] || 0) + 1;
      }

      const latestSternberg = studentAssessments.filter(a => a.type === 'sternberg').sort((a, b) => 
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      )[0];
      
      if (latestSternberg?.score.sternberg) {
        const style = latestSternberg.score.sternberg.style;
        sternbergDistribution[style] = (sternbergDistribution[style] || 0) + 1;
      }

      if (student.educationLevel) {
        levelDistribution[student.educationLevel] = (levelDistribution[student.educationLevel] || 0) + 1;
      }
    });

    setClassStats({
      kolbDistribution: Object.entries(kolbDistribution).map(([name, value]) => ({ name, value })),
      sternbergDistribution: Object.entries(sternbergDistribution).map(([name, value]) => ({ name, value })),
      levelDistribution: Object.entries(levelDistribution).map(([name, value]) => ({ name, value })),
      totalStudents: studentUsers.length,
      assessmentsCompleted: allAssessments.filter(a => 
        studentUsers.some(s => s.id === a.userId)
      ).length,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl">Teacher Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Welcome, {user.name}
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
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{classStats?.totalStudents || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Assessments Completed</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{classStats?.assessmentsCompleted || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Completion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {classStats?.totalStudents > 0 
                  ? Math.round((classStats.assessmentsCompleted / (classStats.totalStudents * 3)) * 100)
                  : 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        {classStats && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Kolb Learning Styles Distribution</CardTitle>
                <CardDescription>
                  How your students prefer to learn
                </CardDescription>
              </CardHeader>
              <CardContent>
                {classStats.kolbDistribution.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={classStats.kolbDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {classStats.kolbDistribution.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No assessment data available yet
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sternberg Thinking Styles</CardTitle>
                <CardDescription>
                  Student thinking style preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                {classStats.sternbergDistribution.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={classStats.sternbergDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No assessment data available yet
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Students by Education Level</CardTitle>
                <CardDescription>
                  Distribution across JHS, SHS, and Tertiary
                </CardDescription>
              </CardHeader>
              <CardContent>
                {classStats.levelDistribution.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={classStats.levelDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {classStats.levelDistribution.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No student data available
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Teaching Recommendations</CardTitle>
                <CardDescription>
                  Based on your class distribution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="mb-2">Diverse Learning Styles</h4>
                    <p className="text-sm">
                      Your class shows diverse learning preferences. Consider using varied teaching methods:
                      group discussions, hands-on activities, theoretical frameworks, and practical applications.
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="mb-2">Differentiated Instruction</h4>
                    <p className="text-sm">
                      Create learning stations that cater to different thinking styles. Rotate students through
                      analytical, creative, and practical activities.
                    </p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg">
                    <h4 className="mb-2">Ghana Education Context</h4>
                    <p className="text-sm">
                      Help students connect their learning styles to appropriate SHS tracks and future career paths
                      in Ghana's education system.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
