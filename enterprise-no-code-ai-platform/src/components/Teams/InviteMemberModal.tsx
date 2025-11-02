import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Mail, 
  UserPlus, 
  Users, 
  Shield,
  Crown,
  Eye,
  Send,
  Copy,
  Calendar
} from 'lucide-react';

interface InviteMemberModalProps {
  teamId: string;
  onClose: () => void;
  onSubmit: (inviteData: any) => void;
}

const ROLES = [
  {
    id: 'admin',
    name: 'Administrator',
    description: 'Full access to all team features',
    icon: <Crown className="h-4 w-4 text-yellow-500" />,
    permissions: [
      'Manage team settings',
      'Add/remove members',
      'Manage billing',
      'Edit all projects',
      'View analytics',
      'Configure security'
    ]
  },
  {
    id: 'manager',
    name: 'Manager',
    description: 'Manage projects and team members',
    icon: <Shield className="h-4 w-4 text-blue-500" />,
    permissions: [
      'Manage team members',
      'Create and edit projects',
      'View analytics',
      'Invite new members'
    ]
  },
  {
    id: 'member',
    name: 'Member',
    description: 'Create and work on projects',
    icon: <Users className="h-4 w-4 text-green-500" />,
    permissions: [
      'Create projects',
      'Edit own projects',
      'View team activities'
    ]
  },
  {
    id: 'viewer',
    name: 'Viewer',
    description: 'Read-only access to projects',
    icon: <Eye className="h-4 w-4 text-gray-500" />,
    permissions: [
      'View projects',
      'Read team discussions'
    ]
  }
];

const InviteMemberModal: React.FC<InviteMemberModalProps> = ({ teamId, onClose, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [inviteData, setInviteData] = useState({
    emails: '',
    role: 'member',
    message: '',
    sendWelcomeEmail: true,
    setExpiration: true,
    expirationDays: 7
  });

  const handleInputChange = (field: string, value: any) => {
    setInviteData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const emailList = inviteData.emails
        .split(',')
        .map(email => email.trim())
        .filter(email => email.length > 0);
      
      const formattedInvites = emailList.map(email => ({
        email,
        role: inviteData.role,
        message: inviteData.message,
        sendWelcomeEmail: inviteData.sendWelcomeEmail,
        expirationDays: inviteData.setExpiration ? inviteData.expirationDays : null
      }));
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      onSubmit({
        teamId,
        invites: formattedInvites
      });
    } catch (error) {
      console.error('Failed to send invitations:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyInvitationLink = () => {
    const inviteLink = `${window.location.origin}/invite/team/${teamId}`;
    navigator.clipboard.writeText(inviteLink);
    // You could add a toast notification here
  };

  const selectedRole = ROLES.find(role => role.id === inviteData.role);

  const isStepValid = (stepNumber: number) => {
    switch (stepNumber) {
      case 1:
        return inviteData.emails.trim().length > 0;
      case 2:
        return inviteData.role !== '';
      case 3:
        return true;
      default:
        return false;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Invite Team Members
          </DialogTitle>
          <DialogDescription>
            Send invitations to join your team and collaborate on AI projects
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-6">
          {[1, 2, 3].map((stepNumber) => (
            <div key={stepNumber} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                step >= stepNumber 
                  ? 'bg-blue-600 border-blue-600 text-white' 
                  : 'border-gray-300 text-gray-400'
              }`}>
                <span className="text-sm font-medium">{stepNumber}</span>
              </div>
              <span className={`ml-2 text-sm ${
                step >= stepNumber ? 'text-blue-600 font-medium' : 'text-gray-400'
              }`}>
                {stepNumber === 1 ? 'Emails' : stepNumber === 2 ? 'Role' : 'Settings'}
              </span>
              {stepNumber < 3 && (
                <div className="w-8 h-0.5 bg-gray-300 mx-4"></div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Email Addresses</CardTitle>
                  <CardDescription>
                    Enter the email addresses of people you want to invite
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Email Addresses *</label>
                    <Textarea
                      value={inviteData.emails}
                      onChange={(e) => handleInputChange('emails', e.target.value)}
                      placeholder="user1@example.com, user2@example.com, user3@example.com"
                      className="mt-1"
                      rows={4}
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Separate multiple emails with commas
                    </p>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-900">Email Invitations</h4>
                        <p className="text-sm text-blue-700 mt-1">
                          Invited users will receive an email with instructions to join your team.
                          They'll need to create an account or log in to accept the invitation.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 border rounded-lg">
                    <div className="flex items-start gap-3">
                      <Copy className="h-5 w-5 text-gray-600 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">Share Invitation Link</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Alternatively, you can share this link directly:
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Input
                            value={`${window.location.origin}/invite/team/${teamId}`}
                            readOnly
                            className="text-xs"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={copyInvitationLink}
                          >
                            Copy
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Select Role</CardTitle>
                  <CardDescription>
                    Choose the role that best fits what these members will be doing
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select 
                    value={inviteData.role} 
                    onValueChange={(value) => handleInputChange('role', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          <div className="flex items-center gap-2">
                            {role.icon}
                            <div>
                              <div className="font-medium">{role.name}</div>
                              <div className="text-xs text-gray-500">{role.description}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {selectedRole && (
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-3 mb-3">
                        {selectedRole.icon}
                        <div>
                          <h4 className="font-medium">{selectedRole.name}</h4>
                          <p className="text-sm text-gray-600">{selectedRole.description}</p>
                        </div>
                      </div>
                      
                      <div>
                        <h5 className="text-sm font-medium mb-2">Permissions:</h5>
                        <ul className="space-y-1">
                          {selectedRole.permissions.map((permission, index) => (
                            <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                              <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                              {permission}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Invitation Settings</CardTitle>
                  <CardDescription>
                    Customize how the invitations will be sent
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Personal Message (Optional)</label>
                    <Textarea
                      value={inviteData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      placeholder="Welcome to our team! We're excited to have you join us..."
                      className="mt-1"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      This message will be included in the invitation email
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">Send Welcome Email</h4>
                      <p className="text-sm text-gray-600">
                        Send a welcome email with getting started information
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={inviteData.sendWelcomeEmail}
                      onChange={(e) => handleInputChange('sendWelcomeEmail', e.target.checked)}
                      className="rounded"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">Set Expiration</h4>
                      <p className="text-sm text-gray-600">
                        Invitation links will expire after a set number of days
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={inviteData.setExpiration}
                      onChange={(e) => handleInputChange('setExpiration', e.target.checked)}
                      className="rounded"
                    />
                  </div>

                  {inviteData.setExpiration && (
                    <div>
                      <label className="text-sm font-medium">Expires In</label>
                      <Select 
                        value={inviteData.expirationDays.toString()} 
                        onValueChange={(value) => handleInputChange('expirationDays', parseInt(value))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 day</SelectItem>
                          <SelectItem value="3">3 days</SelectItem>
                          <SelectItem value="7">7 days</SelectItem>
                          <SelectItem value="14">14 days</SelectItem>
                          <SelectItem value="30">30 days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter className="flex justify-between mt-8">
            <div>
              {step > 1 && (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep(step - 1)}
                >
                  Previous
                </Button>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              
              {step < 3 ? (
                <Button 
                  type="button" 
                  onClick={() => setStep(step + 1)}
                  disabled={!isStepValid(step)}
                >
                  Next
                </Button>
              ) : (
                <Button type="submit" disabled={loading || !isStepValid(step)}>
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Sending Invitations...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Send Invitations
                    </>
                  )}
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default InviteMemberModal;