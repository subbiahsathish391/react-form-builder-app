<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $form->title }}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 text-slate-900">
    <div class="mx-auto max-w-2xl px-6 py-10">
        <div class="rounded-2xl bg-white p-8 shadow-lg">
            <h1 class="text-2xl font-semibold">{{ $form->title }}</h1>
            @if($form->description)
                <p class="mt-2 text-slate-600">{{ $form->description }}</p>
            @endif

            <form id="publicForm" class="mt-6 space-y-5">
                @csrf
                @foreach($form->fields as $field)
                    <div>
                        <label class="mb-2 block text-sm font-medium text-slate-700">{{ $field->label }}</label>
                        @if($field->type === 'textarea')
                            <textarea
                                name="{{ $field->name }}"
                                class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                placeholder="{{ $field->placeholder }}"
                                {{ $field->required ? 'required' : '' }}
                            ></textarea>
                        @elseif($field->type === 'select')
                            <select
                                name="{{ $field->name }}"
                                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                {{ $field->required ? 'required' : '' }}
                            >
                                <option value="">Select an option</option>
                                @foreach((array) $field->options as $option)
                                    <option value="{{ $option }}">{{ $option }}</option>
                                @endforeach
                            </select>
                        @else
                            <input
                                type="{{ $field->type }}"
                                name="{{ $field->name }}"
                                class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                placeholder="{{ $field->placeholder }}"
                                {{ $field->required ? 'required' : '' }}
                            />
                        @endif
                    </div>
                @endforeach
                <button type="submit" class="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Submit</button>
            </form>

            <p id="formMessage" class="mt-4 text-sm"></p>
        </div>
    </div>

    <script>
        const form = document.getElementById('publicForm');
        const message = document.getElementById('formMessage');

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            message.textContent = '';

            const formData = new FormData(form);
            const payload = {};
            for (const [key, value] of formData.entries()) {
                payload[key] = value;
            }

            try {
                const response = await fetch('/api/forms/{{ $form->id }}/submit', {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Submission failed');
                }

                message.className = 'mt-4 text-sm text-emerald-600';
                message.textContent = 'Form submitted successfully.';
                form.reset();
            } catch (error) {
                message.className = 'mt-4 text-sm text-red-600';
                message.textContent = error.message;
            }
        });
    </script>
</body>
</html>
