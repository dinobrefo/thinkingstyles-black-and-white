import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { kolbQuestions, sternbergQuestions, dualProcessQuestions } from '../utils/assessmentQuestions';
import { calculateKolbScore, calculateSternbergScore, calculateDualProcessScore } from '../utils/scoring';
import { saveAssessment, generateId } from '../utils/storage';
import { Assessment, AssessmentScore } from '../types';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';

interface AssessmentTakingProps {
  userId: string;
  type: 'kolb' | 'sternberg' | 'dual-process';
  onComplete: (assessment: Assessment) => void;
  onCancel: () => void;
}

const assessmentTitles = {
  kolb: "Kolb's Learning Cycle Assessment",
  sternberg: "Sternberg's Triarchic Theory Assessment",
  'dual-process': 'Dual Process Theory Assessment',
};

const assessmentDescriptions = {
  kolb: 'Discover your learning style based on how you prefer to learn and process information.',
  sternberg: 'Understand your thinking style: analytical, creative, or practical.',
  'dual-process': 'Learn whether you tend to think intuitively or reflectively.',
};

export function AssessmentTaking({ userId, type, onComplete, onCancel }: AssessmentTakingProps) {
  const questions = type === 'kolb' ? kolbQuestions : type === 'sternberg' ? sternbergQuestions : dualProcessQuestions;
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<number[]>(new Array(questions.length).fill(0));

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleResponse = (value: string) => {
    const newResponses = [...responses];
    newResponses[currentQuestion] = parseInt(value);
    setResponses(newResponses);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    let score: AssessmentScore = {};

    if (type === 'kolb') {
      score.kolb = calculateKolbScore(responses);
    } else if (type === 'sternberg') {
      score.sternberg = calculateSternbergScore(responses);
    } else {
      score.dualProcess = calculateDualProcessScore(responses);
    }

    const assessment: Assessment = {
      id: generateId(),
      userId,
      type,
      responses,
      score,
      completedAt: new Date().toISOString(),
    };

    saveAssessment(assessment);
    onComplete(assessment);
  };

  const isLastQuestion = currentQuestion === questions.length - 1;
  const canProceed = responses[currentQuestion] > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>{assessmentTitles[type]}</CardTitle>
            <CardDescription>{assessmentDescriptions[type]}</CardDescription>
            <div className="pt-4">
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>Question {currentQuestion + 1} of {questions.length}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="text-lg">{questions[currentQuestion].text}</p>

              <RadioGroup
                value={responses[currentQuestion].toString()}
                onValueChange={handleResponse}
                className="space-y-3"
              >
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                  <RadioGroupItem value="1" id="r1" />
                  <Label htmlFor="r1" className="flex-1 cursor-pointer">
                    Strongly Disagree
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                  <RadioGroupItem value="2" id="r2" />
                  <Label htmlFor="r2" className="flex-1 cursor-pointer">
                    Disagree
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                  <RadioGroupItem value="3" id="r3" />
                  <Label htmlFor="r3" className="flex-1 cursor-pointer">
                    Neutral
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                  <RadioGroupItem value="4" id="r4" />
                  <Label htmlFor="r4" className="flex-1 cursor-pointer">
                    Agree
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                  <RadioGroupItem value="5" id="r5" />
                  <Label htmlFor="r5" className="flex-1 cursor-pointer">
                    Strongly Agree
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={currentQuestion === 0 ? onCancel : handlePrevious}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {currentQuestion === 0 ? 'Cancel' : 'Previous'}
              </Button>

              {isLastQuestion ? (
                <Button onClick={handleSubmit} disabled={!canProceed}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Submit
                </Button>
              ) : (
                <Button onClick={handleNext} disabled={!canProceed}>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
