## 1. Diagramme de cas d'utilisation

```mermaid
%%{init: {"theme": "base", "themeVariables": {"darkMode": false, "background": "#FFFFFF", "primaryColor": "#2A2560", "primaryTextColor": "#FFFFFF", "primaryBorderColor": "#7165E8", "secondaryColor": "#1C1940", "tertiaryColor": "#D9D8E0", "mainBkg": "#2A2560", "nodeBorder": "#7165E8", "lineColor": "#333333", "textColor": "#1F1F24", "clusterBkg": "#D9D8E0", "clusterBorder": "#333333", "titleColor": "#1F1F24", "edgeLabelBackground": "#FFFFFF", "noteBkgColor": "#1C1940", "noteTextColor": "#FFFFFF", "noteBorderColor": "#7165E8", "classText": "#FFFFFF", "actorBkg": "#2A2560", "actorTextColor": "#FFFFFF", "actorBorder": "#7165E8", "actorLineColor": "#333333", "signalColor": "#333333", "signalTextColor": "#1F1F24", "labelBoxBkgColor": "#2A2560", "labelBoxBorderColor": "#333333", "labelTextColor": "#FFFFFF", "loopTextColor": "#1F1F24", "transitionColor": "#333333", "transitionLabelColor": "#1F1F24", "specialStateColor": "#7165E8", "stateLabelColor": "#FFFFFF", "stateBkg": "#2A2560"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span { color: #FFFFFF !important; fill: #FFFFFF !important; background-color: #1C1940 !important; } .cluster-label span, .cluster-label p { color: #FFFFFF !important; } .flowchart-link, .transition, .relation, .note-edge, .actor-line, .messageLine0, .messageLine1, .loopLine { stroke: #333333 !important; } marker path, marker circle { fill: #333333 !important; stroke: #333333 !important; } .cluster rect { fill: #D9D8E0 !important; stroke: #333333 !important; } .cluster-label span, .cluster-label p { color: #1F1F24 !important; } .edgeLabel, .edgeLabel p, .edgeLabel span { color: #1F1F24 !important; fill: #1F1F24 !important; background-color: #FFFFFF !important; }"}}%%
flowchart LR
    V(["👤 Visiteur<br/>(Anonyme)"])
    C(["👤 Créateur / Association<br/>(Authentifié)"])

    subgraph L[Système LinkPulse]
        A["Accéder à un lien court<br/>(GET /{code})"]
        B["S'inscrire / Se connecter (JWT)"]
        D["Créer un lien court<br/>(Base62 ou Alias)"]
        E["Configurer expiration<br/>(Date / Max Clics)"]
        F["Gérer ses liens<br/>(Lister, Modifier,<br/>Désactiver, Supprimer)"]
        G["Générer & Télécharger<br/>un QR Code"]
        H["Consulter le tableau<br/>de bord analytique"]
    end

    GEO(["🌐 API Géolocalisation<br/>(ipwho.is)"])

    V --> A
    C --> B
    C --> D
    C --> E
    C --> F
    C --> G
    C --> H
    A -. "«Enrichir IP asynchrone»" .-> GEO

    classDef default fill:#2A2560,stroke:#7165E8,color:#FFFFFF
    linkStyle default stroke:#333333
    style L fill:#D9D8E0,stroke:#333333,color:#1F1F24
```

---

## 2. Diagramme de classes

```mermaid
%%{init: {"theme": "base", "themeVariables": {"darkMode": false, "background": "#FFFFFF", "primaryColor": "#2A2560", "primaryTextColor": "#FFFFFF", "primaryBorderColor": "#7165E8", "secondaryColor": "#1C1940", "tertiaryColor": "#D9D8E0", "mainBkg": "#2A2560", "nodeBorder": "#7165E8", "lineColor": "#333333", "textColor": "#1F1F24", "clusterBkg": "#D9D8E0", "clusterBorder": "#333333", "titleColor": "#1F1F24", "edgeLabelBackground": "#FFFFFF", "noteBkgColor": "#1C1940", "noteTextColor": "#FFFFFF", "noteBorderColor": "#7165E8", "classText": "#FFFFFF", "actorBkg": "#2A2560", "actorTextColor": "#FFFFFF", "actorBorder": "#7165E8", "actorLineColor": "#333333", "signalColor": "#333333", "signalTextColor": "#1F1F24", "labelBoxBkgColor": "#2A2560", "labelBoxBorderColor": "#333333", "labelTextColor": "#FFFFFF", "loopTextColor": "#1F1F24", "transitionColor": "#333333", "transitionLabelColor": "#1F1F24", "specialStateColor": "#7165E8", "stateLabelColor": "#FFFFFF", "stateBkg": "#2A2560"}, "themeCSS": " .flowchart-link, .transition, .relation, .note-edge, .actor-line, .messageLine0, .messageLine1, .loopLine { stroke: #333333 !important; } marker path, marker circle { fill: #333333 !important; stroke: #333333 !important; } .cluster rect { fill: #D9D8E0 !important; stroke: #333333 !important; } .cluster-label span, .cluster-label p { color: #1F1F24 !important; } .edgeLabel, .edgeLabel p, .edgeLabel span { color: #1F1F24 !important; fill: #1F1F24 !important; background-color: #FFFFFF !important; }"}}%%
classDiagram
    class User {
        +id: UUID
        +email: String
        +hashed_password: String
        +created_at: DateTime
        +register(email, password) void
        +verify_password(password) Boolean
    }

    class Link {
        +id: UUID
        +user_id: UUID
        +code: String
        +original_url: String
        +status: LinkStatus
        +click_count: Integer
        +max_clicks: Integer
        +expires_at: DateTime
        +created_at: DateTime
        +is_accessible() Boolean
        +increment_click() void
    }

    class ClickLog {
        +id: UUID
        +link_id: UUID
        +clicked_at: DateTime
        +browser: String
        +os: String
        +country: String
        +ip_hash: String
    }

    class LinkStatus {
        <<enumeration>>
        ACTIF
        EXPIRE
        EPUISE
        DESACTIVE
    }

    User "1" --> "0..*" Link : crée
    Link "1" --> "0..*" ClickLog : reçoit
    Link "0..*" --> "1" LinkStatus : possède

    style User fill:#2A2560,stroke:#7165E8,color:#FFFFFF
    style Link fill:#2A2560,stroke:#7165E8,color:#FFFFFF
    style ClickLog fill:#2A2560,stroke:#7165E8,color:#FFFFFF
    style LinkStatus fill:#2A2560,stroke:#7165E8,color:#FFFFFF
```

---

## 3. Diagramme de séquence — Ouverture d'un lien court

```mermaid
%%{init: {"theme": "base", "themeVariables": {"darkMode": false, "background": "#FFFFFF", "primaryColor": "#2A2560", "primaryTextColor": "#FFFFFF", "primaryBorderColor": "#7165E8", "secondaryColor": "#1C1940", "tertiaryColor": "#D9D8E0", "mainBkg": "#2A2560", "nodeBorder": "#7165E8", "lineColor": "#333333", "textColor": "#1F1F24", "clusterBkg": "#D9D8E0", "clusterBorder": "#333333", "titleColor": "#1F1F24", "edgeLabelBackground": "#FFFFFF", "noteBkgColor": "#B4AEF5", "noteTextColor": "#17152F", "noteBorderColor": "#7165E8", "classText": "#FFFFFF", "actorBkg": "#7165E8", "actorTextColor": "#FFFFFF", "actorBorder": "#B4AEF5", "actorLineColor": "#333333", "signalColor": "#333333", "signalTextColor": "#1F1F24", "labelBoxBkgColor": "#2A2560", "labelBoxBorderColor": "#333333", "labelTextColor": "#FFFFFF", "loopTextColor": "#1F1F24", "transitionColor": "#333333", "transitionLabelColor": "#1F1F24", "specialStateColor": "#7165E8", "stateLabelColor": "#FFFFFF", "stateBkg": "#2A2560"}, "themeCSS": ".actor { fill: #7165E8 !important; stroke: #7165E8 !important; } text.actor, text.actor tspan { fill: #FFFFFF !important; stroke: none !important; } .actor-line, .messageLine0, .messageLine1, .loopLine { stroke: #333333 !important; } .note { fill: #B4AEF5 !important; stroke: #7165E8 !important; } .noteText, .noteText tspan { fill: #17152F !important; } .labelBox { fill: #2A2560 !important; stroke: #7165E8 !important; } .labelText { fill: #FFFFFF !important; } .messageText, .loopText, .loopText tspan { fill: #1F1F24 !important; } .actor-man circle, .actor-man line { fill: #7165E8 !important; stroke: #B4AEF5 !important; } .flowchart-link, .transition, .relation, .note-edge, .actor-line, .messageLine0, .messageLine1, .loopLine { stroke: #333333 !important; } marker path, marker circle { fill: #333333 !important; stroke: #333333 !important; } .cluster rect { fill: #D9D8E0 !important; stroke: #333333 !important; } .cluster-label span, .cluster-label p { color: #1F1F24 !important; } .edgeLabel, .edgeLabel p, .edgeLabel span { color: #1F1F24 !important; fill: #1F1F24 !important; background-color: #FFFFFF !important; } g.actor-man text, g.actor-man tspan, .actor-man > text > tspan { fill: #1F1F24 !important; } text.actor.actor-man tspan, text.actor-man tspan, g.actor-man text.actor tspan, g.actor-man text.actor { fill: #1F1F24 !important; }"}}%%
sequenceDiagram
    actor Visiteur
    participant API as Backend
    participant DB as Base de données
    participant Geo as API ipwho.is

    Visiteur->>API: GET /{code}
    API->>DB: Chercher le lien
    DB-->>API: Résultat

    alt Lien introuvable
        API-->>Visiteur: 404 - Lien introuvable
    else Lien non disponible
        Note over API,DB: Lien expiré, désactivé ou limite de clics atteinte
        API-->>Visiteur: 410 - Lien indisponible
    else Lien valide
        API->>DB: Ajouter 1 au compteur
        DB-->>API: Compteur mis à jour
        API-->>Visiteur: 302 - Redirection vers l'URL

        Note over API: La suite se fait en arrière-plan
        API->>API: Lire le navigateur et le système
        API->>Geo: Chercher le pays (timeout 1,5 s)

        alt Pays trouvé
            Geo-->>API: Retourner le pays
            API->>DB: Enregistrer le clic avec le pays
        else Erreur ou timeout
            Geo-->>API: Erreur ou aucune réponse
            API->>API: country = null
            API->>DB: Enregistrer le clic avec country = null
        end
    end
```

---

## 4. Diagramme d'états — Cycle de vie d'un lien

```mermaid
%%{init: {"theme": "base", "themeVariables": {"darkMode": false, "background": "#FFFFFF", "primaryColor": "#2A2560", "primaryTextColor": "#FFFFFF", "primaryBorderColor": "#7165E8", "secondaryColor": "#1C1940", "tertiaryColor": "#D9D8E0", "mainBkg": "#2A2560", "nodeBorder": "#7165E8", "lineColor": "#333333", "textColor": "#1F1F24", "clusterBkg": "#D9D8E0", "clusterBorder": "#333333", "titleColor": "#1F1F24", "edgeLabelBackground": "#FFFFFF", "noteBkgColor": "#1C1940", "noteTextColor": "#FFFFFF", "noteBorderColor": "#7165E8", "classText": "#FFFFFF", "actorBkg": "#2A2560", "actorTextColor": "#FFFFFF", "actorBorder": "#7165E8", "actorLineColor": "#333333", "signalColor": "#333333", "signalTextColor": "#1F1F24", "labelBoxBkgColor": "#2A2560", "labelBoxBorderColor": "#333333", "labelTextColor": "#FFFFFF", "loopTextColor": "#1F1F24", "transitionColor": "#333333", "transitionLabelColor": "#1F1F24", "specialStateColor": "#7165E8", "stateLabelColor": "#FFFFFF", "stateBkg": "#2A2560"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span { color: #FFFFFF !important; fill: #FFFFFF !important; background-color: #1C1940 !important; } .cluster-label span, .cluster-label p { color: #FFFFFF !important; } .flowchart-link, .transition, .relation, .note-edge, .actor-line, .messageLine0, .messageLine1, .loopLine { stroke: #333333 !important; } marker path, marker circle { fill: #333333 !important; stroke: #333333 !important; } .cluster rect { fill: #D9D8E0 !important; stroke: #333333 !important; } .cluster-label span, .cluster-label p { color: #1F1F24 !important; } .edgeLabel, .edgeLabel p, .edgeLabel span { color: #1F1F24 !important; fill: #1F1F24 !important; background-color: #FFFFFF !important; }"}}%%
stateDiagram-v2
    [*] --> ACTIF : Créer le lien

    ACTIF --> EXPIRE : Date dépassée
    ACTIF --> EPUISE : Limite de clics atteinte
    ACTIF --> DESACTIVE : Désactiver le lien

    DESACTIVE --> ACTIF : Réactiver le lien
    DESACTIVE --> EXPIRE : Date dépassée

    ACTIF --> [*] : Supprimer le lien
    DESACTIVE --> [*] : Supprimer le lien
    EXPIRE --> [*] : Supprimer le lien
    EPUISE --> [*] : Supprimer le lien

    note right of EXPIRE
        Un lien expiré, épuisé ou désactivé
        ne peut plus être ouvert.
        Le serveur répond 410.
    end note

    classDef violet fill:#2A2560,stroke:#7165E8,color:#FFFFFF
    class ACTIF,EXPIRE,EPUISE,DESACTIVE violet
```

---

## 5. Diagramme d'activité — Création d'un lien

```mermaid
%%{init: {"theme": "base", "themeVariables": {"darkMode": false, "background": "#FFFFFF", "primaryColor": "#2A2560", "primaryTextColor": "#FFFFFF", "primaryBorderColor": "#7165E8", "secondaryColor": "#1C1940", "tertiaryColor": "#D9D8E0", "mainBkg": "#2A2560", "nodeBorder": "#7165E8", "lineColor": "#333333", "textColor": "#1F1F24", "clusterBkg": "#D9D8E0", "clusterBorder": "#333333", "titleColor": "#1F1F24", "edgeLabelBackground": "#FFFFFF", "noteBkgColor": "#1C1940", "noteTextColor": "#FFFFFF", "noteBorderColor": "#7165E8", "classText": "#FFFFFF", "actorBkg": "#2A2560", "actorTextColor": "#FFFFFF", "actorBorder": "#7165E8", "actorLineColor": "#333333", "signalColor": "#333333", "signalTextColor": "#1F1F24", "labelBoxBkgColor": "#2A2560", "labelBoxBorderColor": "#333333", "labelTextColor": "#FFFFFF", "loopTextColor": "#1F1F24", "transitionColor": "#333333", "transitionLabelColor": "#1F1F24", "specialStateColor": "#7165E8", "stateLabelColor": "#FFFFFF", "stateBkg": "#2A2560"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span { color: #FFFFFF !important; fill: #FFFFFF !important; background-color: #1C1940 !important; } .cluster-label span, .cluster-label p { color: #FFFFFF !important; } .flowchart-link, .transition, .relation, .note-edge, .actor-line, .messageLine0, .messageLine1, .loopLine { stroke: #333333 !important; } marker path, marker circle { fill: #333333 !important; stroke: #333333 !important; } .cluster rect { fill: #D9D8E0 !important; stroke: #333333 !important; } .cluster-label span, .cluster-label p { color: #1F1F24 !important; } .edgeLabel, .edgeLabel p, .edgeLabel span { color: #1F1F24 !important; fill: #1F1F24 !important; background-color: #FFFFFF !important; }"}}%%
flowchart TD
    A([Début]) --> B[Recevoir les informations du lien]
    B --> C{Token JWT valide ?}

    C -- Non --> D[Erreur 401 : utilisateur non connecté]
    C -- Oui --> E{URL valide ?}

    E -- Non --> F[Erreur 400 : URL invalide]
    E -- Oui --> G{Domaine autorisé ?}

    G -- Non --> H[Erreur 403 : domaine non autorisé]
    G -- Oui --> I{Alias déjà utilisé ?}

    I -- Oui --> J[Erreur 409 : alias déjà utilisé]
    I -- Non --> K[Générer un code court]

    K --> M{Code déjà utilisé ?}
    M -- Oui --> N[Générer un autre code]
    N --> M
    M -- Non --> O[Enregistrer le lien]
    O --> P[201 : retourner le lien créé]

    D --> Q([Fin])
    F --> Q
    H --> Q
    J --> Q
    P --> Q

    classDef default fill:#2A2560,stroke:#7165E8,color:#FFFFFF
    classDef decision fill:#1C1940,stroke:#7165E8,color:#FFFFFF
    class C,E,G,I,M decision
    linkStyle default stroke:#333333
```

----

## 6. Diagramme de déploiement

```mermaid
%%{init: {"theme": "base", "themeVariables": {"darkMode": false, "background": "#FFFFFF", "primaryColor": "#2A2560", "primaryTextColor": "#FFFFFF", "primaryBorderColor": "#7165E8", "secondaryColor": "#1C1940", "tertiaryColor": "#D9D8E0", "mainBkg": "#2A2560", "nodeBorder": "#7165E8", "lineColor": "#333333", "textColor": "#1F1F24", "clusterBkg": "#D9D8E0", "clusterBorder": "#333333", "titleColor": "#1F1F24", "edgeLabelBackground": "#FFFFFF", "noteBkgColor": "#1C1940", "noteTextColor": "#FFFFFF", "noteBorderColor": "#7165E8", "classText": "#FFFFFF", "actorBkg": "#2A2560", "actorTextColor": "#FFFFFF", "actorBorder": "#7165E8", "actorLineColor": "#333333", "signalColor": "#333333", "signalTextColor": "#1F1F24", "labelBoxBkgColor": "#2A2560", "labelBoxBorderColor": "#333333", "labelTextColor": "#FFFFFF", "loopTextColor": "#1F1F24", "transitionColor": "#333333", "transitionLabelColor": "#1F1F24", "specialStateColor": "#7165E8", "stateLabelColor": "#FFFFFF", "stateBkg": "#2A2560"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span { color: #FFFFFF !important; fill: #FFFFFF !important; background-color: #1C1940 !important; } .cluster-label span, .cluster-label p { color: #FFFFFF !important; } .flowchart-link, .transition, .relation, .note-edge, .actor-line, .messageLine0, .messageLine1, .loopLine { stroke: #333333 !important; } marker path, marker circle { fill: #333333 !important; stroke: #333333 !important; } .cluster rect { fill: #D9D8E0 !important; stroke: #333333 !important; } .cluster-label span, .cluster-label p { color: #1F1F24 !important; } .edgeLabel, .edgeLabel p, .edgeLabel span { color: #1F1F24 !important; fill: #1F1F24 !important; background-color: #FFFFFF !important; }"}}%%
flowchart TB
    U[Appareil de l'utilisateur<br/>Navigateur web]

    subgraph V[Vercel]
        FE[Frontend React / Vite]
    end

    subgraph R[Render]
        BE[Backend FastAPI]
    end

    subgraph N[Neon]
        DB[(Base de données PostgreSQL)]
    end

    GEO[API ipwho.is<br/>Géolocalisation]

    U -->|HTTPS| FE
    U -->|Requêtes API| BE
    FE -->|HTTPS / JSON| BE
    BE -->|SQL| DB
    BE -->|HTTPS| GEO

    classDef default fill:#2A2560,stroke:#7165E8,color:#FFFFFF
    linkStyle default stroke:#333333
    style V fill:#D9D8E0,stroke:#333333,color:#1F1F24
    style R fill:#D9D8E0,stroke:#333333,color:#1F1F24
    style N fill:#D9D8E0,stroke:#333333,color:#1F1F24
```