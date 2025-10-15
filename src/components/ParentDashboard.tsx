import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Assessment } from '../types';
import { getAllUsers, getAllAssessments } from '../utils/storage';
import { getGhanaMapping, getStyleDescription } from '../utils/scoring';
import { LogOut, User as UserIcon, BookOpen, Lightbulb, Heart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface ParentDashboardProps {
  user: User;
  onLogout: () => void;
}

export function ParentDashboard({ user, onLogout }: ParentDashboardProps) {
  const [children, setChildren] = useState<User[]>([]);
  const [childrenData, setChildrenData] = useState<Map<string, Assessment[]>>(new Map());

  useEffect(() => {
    loadChildrenData();
  }, [user.id]);

  const loadChildrenData = () => {
    const allUsers = getAllUsers();
    const allAssessments = getAllAssessments();
    
    // For demo, show all students
    const studentUsers = allUsers.filter(u => u.role === 'student');
    setChildren(studentUsers);

    const dataMap = new Map();
    studentUsers.forEach(child => {
      const assessments = allAssessments.filter(a => a.userId === child.id);
      dataMap.set(child.id, assessments);
    });
    setChildrenData(dataMap);
  };

  const getLatestAssessment = (childId: string, type: 'kolb' | 'sternberg' | 'dual-process') => {
    const assessments = childrenData.get(childId) || [];
    return assessments.filter(a => a.type === type).sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    )[0];
  };

  const getSupportTips = (assessment: Assessment | undefined) => {
    if (!assessment) return [];

    const tips: string[] = [];

    if (assessment.score.kolb) {
      const style = assessment.score.kolb.style;
      switch (style) {
        case 'Diverging':
          tips.push('Encourage group study sessions and discussions');
          tips.push('Ask them to explain what they\'re learning in their own words');
          tips.push('Support their creative approaches to problem-solving');
          break;
        case 'Assimilating':
          tips.push('Provide quiet study time and organized materials');
          tips.push('Help them create structured study schedules');
          tips.push('Encourage them to make notes and summaries');
          break;
        case 'Converging':
          tips.push('Support hands-on learning activities and experiments');
          tips.push('Help them apply concepts to real-world problems');
          tips.push('Encourage practical application of knowledge');
          break;
        case 'Accommodating':
          tips.push('Provide opportunities for active learning');
          tips.push('Support their adaptability and flexibility');
          tips.push('Encourage trial-and-error learning approaches');
          break;
      }
    }

    if (assessment.score.sternberg) {
      const style = assessment.score.sternberg.style;
      switch (style) {
        case 'Analytical':
          tips.push('Provide resources for deeper analysis and research');
          tips.push('Encourage critical thinking about topics');
          tips.push('Support systematic problem-solving approaches');
          break;
        case 'Creative':
          tips.push('Allow time for creative projects and exploration');
          tips.push('Encourage unique approaches to assignments');
          tips.push('Support their imaginative thinking');
          break;
        case 'Practical':
          tips.push('Help them see real-world applications of learning');
          tips.push('Support hands-on projects and activities');
          tips.push('Encourage practical skill development');
          break;
      }
    }

    if (assessment.score.dualProcess) {
      const style = assessment.score.dualProcess.style;
      if (style === 'Intuitive') {
        tips.push('Remind them to slow down and check their work');
        tips.push('Encourage them to plan before acting on instinct');
      } else if (style === 'Reflective') {
        tips.push('Help them trust their preparation');
        tips.push('Encourage timely decision-making');
      }
    }

    return tips;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl">Parent Dashboard</h1>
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
        {children.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No Children Linked</CardTitle>
              <CardDescription>
                Link your child's account to view their assessment results and get personalized support tips.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <Tabs defaultValue={children[0]?.id} className="space-y-6">
            <TabsList>
              {children.map(child => (
                <TabsTrigger key={child.id} value={child.id}>
                  <UserIcon className="mr-2 h-4 w-4" />
                  {child.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {children.map(child => {
              const kolbAssessment = getLatestAssessment(child.id, 'kolb');
              const sternbergAssessment = getLatestAssessment(child.id, 'sternberg');
              const dualProcessAssessment = getLatestAssessment(child.id, 'dual-process');
              const ghanaMapping = kolbAssessment || sternbergAssessment 
                ? getGhanaMapping({
                    kolb: kolbAssessment?.score.kolb,
                    sternberg: sternbergAssessment?.score.sternberg,
                    dualProcess: dualProcessAssessment?.score.dualProcess,
                  })
                : null;

              return (
                <TabsContent key={child.id} value={child.id} className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <UserIcon className="h-5 w-5" />
                        {child.name}'s Profile
                      </CardTitle>
                      <CardDescription>
                        {child.educationLevel} Student • Age {child.age || 'N/A'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <h4 className="text-sm mb-2">Learning Style</h4>
                          {kolbAssessment ? (
                            <Badge>{kolbAssessment.score.kolb?.style}</Badge>
                          ) : (
                            <p className="text-sm text-muted-foreground">Not assessed yet</p>
                          )}
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg">
                          <h4 className="text-sm mb-2">Thinking Style</h4>
                          {sternbergAssessment ? (
                            <Badge>{sternbergAssessment.score.sternberg?.style}</Badge>
                          ) : (
                            <p className="text-sm text-muted-foreground">Not assessed yet</p>
                          )}
                        </div>
                        <div className="p-4 bg-amber-50 rounded-lg">
                          <h4 className="text-sm mb-2">Decision Style</h4>
                          {dualProcessAssessment ? (
                            <Badge>{dualProcessAssessment.score.dualProcess?.style}</Badge>
                          ) : (
                            <p className="text-sm text-muted-foreground">Not assessed yet</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {ghanaMapping && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          Education Guidance for Ghana
                        </CardTitle>
                        <CardDescription>
                          Recommended paths based on {child.name}'s thinking styles
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="mb-2">Recommended SHS Tracks</h4>
                          <div className="flex flex-wrap gap-2">
                            {ghanaMapping.shsTrack.map(track => (
                              <Badge key={track} variant="secondary">{track}</Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="mb-2">Suggested Tertiary Focus</h4>
                          <div className="flex flex-wrap gap-2">
                            {ghanaMapping.tertiaryFocus.map(area => (
                              <Badge key={area} variant="outline">{area}</Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="mb-2">Career Suggestions</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            {ghanaMapping.careerSuggestions.map(career => (
                              <li key={career}>{career}</li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5" />
                        How You Can Support {child.name}
                      </CardTitle>
                      <CardDescription>
                        Personalized tips based on their thinking styles
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {kolbAssessment || sternbergAssessment || dualProcessAssessment ? (
                        <div className="space-y-4">
                          {kolbAssessment && (
                            <div className="p-4 bg-blue-50 rounded-lg">
                              <h4 className="mb-2 flex items-center gap-2">
                                <Lightbulb className="h-4 w-4" />
                                Learning Style Support
                              </h4>
                              <ul className="space-y-2 text-sm">
                                {getSupportTips(kolbAssessment).slice(0, 3).map((tip, idx) => (
                                  <li key={idx}>• {tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {sternbergAssessment && (
                            <div className="p-4 bg-green-50 rounded-lg">
                              <h4 className="mb-2 flex items-center gap-2">
                                <Lightbulb className="h-4 w-4" />
                                Thinking Style Support
                              </h4>
                              <ul className="space-y-2 text-sm">
                                {getSupportTips(sternbergAssessment).map((tip, idx) => (
                                  <li key={idx}>• {tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {dualProcessAssessment && (
                            <div className="p-4 bg-amber-50 rounded-lg">
                              <h4 className="mb-2 flex items-center gap-2">
                                <Lightbulb className="h-4 w-4" />
                                Decision-Making Support
                              </h4>
                              <ul className="space-y-2 text-sm">
                                {getSupportTips(dualProcessAssessment).map((tip, idx) => (
                                  <li key={idx}>• {tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          <div className="p-4 bg-purple-50 rounded-lg">
                            <h4 className="mb-2">General Support Tips</h4>
                            <ul className="space-y-2 text-sm">
                              <li>• Create a consistent study environment and routine</li>
                              <li>• Celebrate their unique strengths and approaches</li>
                              <li>• Communicate regularly with their teachers</li>
                              <li>• Encourage self-reflection on their learning</li>
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Encourage {child.name} to complete the assessments to receive personalized support recommendations.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              );
            })}
          </Tabs>
        )}
      </div>
    </div>
  );
}
