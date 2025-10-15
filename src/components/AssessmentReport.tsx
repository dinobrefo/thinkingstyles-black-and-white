import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Assessment } from '../types';
import { getGhanaMapping, getStyleDescription } from '../utils/scoring';
import { saveReflection, generateId } from '../utils/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { BookOpen, Briefcase, Lightbulb, FileText, Download, ArrowLeft } from 'lucide-react';
import { generatePDF } from '../utils/pdfGenerator';

interface AssessmentReportProps {
  assessment: Assessment;
  userName: string;
  onBack: () => void;
}

export function AssessmentReport({ assessment, userName, onBack }: AssessmentReportProps) {
  const [reflection, setReflection] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  const ghanaMapping = getGhanaMapping(assessment.score);

  const handleSaveReflection = () => {
    if (reflection.trim()) {
      saveReflection({
        id: generateId(),
        userId: assessment.userId,
        assessmentId: assessment.id,
        content: reflection,
        createdAt: new Date().toISOString(),
      });
      setReflectionSaved(true);
      setTimeout(() => setReflectionSaved(false), 3000);
    }
  };

  const handleDownloadPDF = () => {
    generatePDF(assessment, userName, ghanaMapping);
  };

  const getChartData = () => {
    if (assessment.score.kolb) {
      return [
        { name: 'Concrete Experience', value: assessment.score.kolb.scores.CE },
        { name: 'Reflective Observation', value: assessment.score.kolb.scores.RO },
        { name: 'Abstract Conceptualization', value: assessment.score.kolb.scores.AC },
        { name: 'Active Experimentation', value: assessment.score.kolb.scores.AE },
      ];
    } else if (assessment.score.sternberg) {
      return [
        { name: 'Analytical', value: assessment.score.sternberg.scores.analytical },
        { name: 'Creative', value: assessment.score.sternberg.scores.creative },
        { name: 'Practical', value: assessment.score.sternberg.scores.practical },
      ];
    } else if (assessment.score.dualProcess) {
      return [
        { name: 'Intuitive (System 1)', value: assessment.score.dualProcess.scores.system1 },
        { name: 'Reflective (System 2)', value: assessment.score.dualProcess.scores.system2 },
      ];
    }
    return [];
  };

  const getMainStyle = () => {
    if (assessment.score.kolb) return assessment.score.kolb.style;
    if (assessment.score.sternberg) return assessment.score.sternberg.style;
    if (assessment.score.dualProcess) return assessment.score.dualProcess.style;
    return '';
  };

  const mainStyle = getMainStyle();
  const styleDescription = getStyleDescription(assessment.type, mainStyle);
  const chartData = getChartData();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <Button onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Your Thinking Style Profile</CardTitle>
                <CardDescription>
                  Assessment completed on {new Date(assessment.completedAt).toLocaleDateString()}
                </CardDescription>
              </div>
              <Badge className="text-lg px-4 py-2">{mainStyle}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-muted-foreground">{styleDescription}</p>
            </div>

            <div>
              <h3 className="flex items-center gap-2 mb-4">
                <BarChart className="h-5 w-5" />
                Your Scores
              </h3>
              <div className="h-64">
                {assessment.type === 'kolb' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={chartData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="name" />
                      <PolarRadiusAxis />
                      <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Ghana Education Guidance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="mb-2">Recommended SHS Tracks</h4>
              <div className="flex flex-wrap gap-2">
                {ghanaMapping.shsTrack.map((track) => (
                  <Badge key={track} variant="secondary">
                    {track}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2">Suggested Tertiary Focus Areas</h4>
              <div className="flex flex-wrap gap-2">
                {ghanaMapping.tertiaryFocus.map((area) => (
                  <Badge key={area} variant="outline">
                    {area}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h4 className="flex items-center gap-2 mb-2">
                <Briefcase className="h-4 w-4" />
                Career Suggestions
              </h4>
              <ul className="list-disc list-inside space-y-1">
                {ghanaMapping.careerSuggestions.map((career) => (
                  <li key={career}>{career}</li>
                ))}
              </ul>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="flex items-center gap-2 mb-2">
                <Lightbulb className="h-4 w-4 text-blue-600" />
                Decision-Making Tip
              </h4>
              <p className="text-sm">{ghanaMapping.decisionTip}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Personal Reflection
            </CardTitle>
            <CardDescription>
              Write down your thoughts about these results. How do they align with your experiences?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reflection">Your Reflection</Label>
              <Textarea
                id="reflection"
                placeholder="What insights have you gained? How will you use this information in your studies?"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                rows={6}
              />
            </div>
            <Button onClick={handleSaveReflection} disabled={!reflection.trim()}>
              {reflectionSaved ? 'Saved!' : 'Save Reflection'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
