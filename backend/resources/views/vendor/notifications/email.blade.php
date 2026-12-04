<x-mail::layout>
    {{-- Custom header content --}}
    <x-slot:header>
        <x-mail::header :url="config('app.frontend_url')">
            {{ config('app.name') }}
        </x-mail::header>
    </x-slot:header>

    {{-- Custom email body --}}
    {{-- Greeting --}}
    <table align="center" width="100%" cellpadding="0" cellspacing="0" role="presentation"
        style="margin:30px auto;text-align:center;width:100%">
        <h1 style="color:#3d4852;font-size:18px;font-weight:bold;text-align:left;">
            {{ $greeting ?? __('notifications.greeting') }}
        </h1>
        @foreach ($introLines as $line)
            <p style="font-size:16px;line-height:1.5em;text-align:left;">
                {!! $line !!}
            </p>
        @endforeach
        <table align="center" width="100%" cellpadding="0" cellspacing="0" role="presentation"
            style="margin:30px auto;text-align:center;width:100%">
            <tr>
                <td align="center">
                    <table border="0" cellpadding="0" cellspacing="0" role="presentation">
                        <tr>
                            <td>
                                <a href="{{ $actionUrl }}"
                                    style="border-radius:4px;color:#fff;display:inline-block;text-decoration:none;background-color:#00AE65;border:8px solid #00AE65;padding:10px 20px;">
                                    {!! $actionText !!}
                                </a>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
        @foreach ($outroLines as $line)
            <p style="font-size:16px;line-height:1.5em;text-align:left;">
                {!! $line !!}
            </p>
        @endforeach
        <p style="font-size:16px;line-height:1.5em;text-align:left;">
            {!! __('notifications.regards') !!}<br>{!! config('app.name') !!}
        </p>
        <p
            style="font-size:14px;line-height:1.5em;text-align:left;border-top:1px solid #e8e5ef;margin-top:25px;padding-top:25px">
            {!! __('notifications.trouble_clicking', ['actionText' => $actionText]) !!}
            <br>
            <span style="word-break:break-all;">
                <a href="{{ $actionUrl }}" style="color:#3869d4;">{{ $displayableActionUrl }}</a>
            </span>
        </p>
    </table>

    {{-- Subcopy --}}
    @isset($subcopy)
        <x-slot:subcopy>
            <x-mail::subcopy>
                {{ $subcopy }}
            </x-mail::subcopy>
        </x-slot:subcopy>
    @endisset

    {{-- Footer --}}
    <x-slot:footer>
        <x-mail::footer>
            © {{ date('Y') }} {{ config('app.name') }}. {!! __('email.copyright') !!}
        </x-mail::footer>
    </x-slot:footer>
</x-mail::layout>
