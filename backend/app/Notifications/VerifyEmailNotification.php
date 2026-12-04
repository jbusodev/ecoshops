<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Translation\HasLocalePreference;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Log;

class VerifyEmailNotification extends Notification implements HasLocalePreference, ShouldQueue
{
    use Queueable;

    public $locale;

    /**
     * Create a new notification instance.
     */
    public function __construct()
    {
        // $this->locale = $locale;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    protected function verificationUrl($notifiable)
    {
        $frontendUrl = config('app.frontend_url', 'http://localhost:3000');

        $temporarySignedUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            [
                'id' => $notifiable->getKey(),
                'hash' => sha1($notifiable->getEmailForVerification()),
            ],
            false
        );

        return $frontendUrl . '/' . $notifiable->locale . '/verify-email/' . $notifiable->getKey() . '/' . sha1($notifiable->getEmailForVerification()) . '?' . parse_url($temporarySignedUrl, PHP_URL_QUERY);
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        app()->setLocale($notifiable->locale ?? 'en');
		
		// Log::info('Sending verification email to: ' . $notifiable->email);

        return (new MailMessage)
            ->subject(__('email.verify_subject'))
            ->greeting(__('notifications.greeting'))
            ->line(__('email.verify_line'))
            ->action(__('email.verify_action'), $this->verificationUrl($notifiable));
    }

    public function preferredLocale()
    {
        return $this->locale;
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            //
        ];
    }
}
