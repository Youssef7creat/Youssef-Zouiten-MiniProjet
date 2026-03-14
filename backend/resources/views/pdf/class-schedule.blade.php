<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #2d3748; }
        .header { background: #1e40af; color: white; padding: 15px 20px; text-align: center; border-radius: 8px; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 18px; }
        .header p { margin: 4px 0 0; font-size: 11px; opacity: 0.85; }
        .class-info { background: #f0f4ff; border-left: 4px solid #1e40af; padding: 10px 14px; margin-bottom: 20px; border-radius: 4px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #1e40af; color: white; padding: 8px; text-align: center; }
        td { padding: 7px 8px; border: 1px solid #e2e8f0; text-align: center; }
        tr:nth-child(even) td { background: #f7f8fc; }
        .day-cell { background: #dbeafe; font-weight: bold; color: #1e40af; }
        .footer { margin-top: 24px; text-align: center; font-size: 10px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📅 Emploi du Temps</h1>
        <p>Académie de Gestion — Année universitaire 2024/2025</p>
    </div>

    <div class="class-info">
        <strong>Classe :</strong> {{ $class->name }} &nbsp;|&nbsp;
        <strong>Niveau :</strong> {{ $class->level }} &nbsp;|&nbsp;
        <strong>Filière :</strong> {{ $class->field }}
    </div>

    <table>
        <thead>
            <tr>
                <th>Jour</th>
                <th>Horaire</th>
                <th>Module</th>
                <th>Enseignant</th>
                <th>Salle</th>
            </tr>
        </thead>
        <tbody>
            @foreach($schedules as $schedule)
            <tr>
                <td class="day-cell">{{ $schedule->day_of_week }}</td>
                <td>{{ substr($schedule->start_time, 0, 5) }} - {{ substr($schedule->end_time, 0, 5) }}</td>
                <td><strong>{{ $schedule->module?->title }}</strong><br><small>{{ $schedule->module?->code }}</small></td>
                <td>{{ $schedule->teacher?->first_name }} {{ $schedule->teacher?->last_name }}</td>
                <td>{{ $schedule->room }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Document généré le {{ now()->format('d/m/Y à H:i') }} — Plateforme de Gestion Académique
    </div>
</body>
</html>
