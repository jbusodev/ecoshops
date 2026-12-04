<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Translation\HasLocalePreference;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ShopApprovedNotification extends Notification implements ShouldQueue, HasLocalePreference
{
    use Queueable;

    public $locale;
    public $shopId;
    protected $shopName;

    /**
     * Create a new notification instance.
     */
    public function __construct($shopId, $shopName)
    {
        $this->shopId = $shopId;
        $this->shopName = $shopName;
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

    protected function shopUrl($notifiable)
    {
        $frontendUrl = config('app.frontend_url', 'http://localhost:3000');

        return $frontendUrl . '/' . $notifiable->locale . '/shops/' . $this->shopId;
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        app()->setLocale($notifiable->locale ?? 'en');


        return (new MailMessage)
            ->subject(__('email.published_subject'))
            ->greeting(__('notifications.greeting'))
            ->line(__('email.published_line', ['name' => $this->shopName]))
            ->action(__('email.published_action'), $this->shopUrl($notifiable))
            ->line(__('email.published_thanks'));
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
            'shop_id' => $this->shopId,
        ];
    }
}
