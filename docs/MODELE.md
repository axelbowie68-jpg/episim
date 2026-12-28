# Modèle SEIR-Ω

Le modèle répartit une population totale $N$ en quatre compartiments :
- $S$ : susceptibles
- $E$ : exposés (incubants)
- $I$ : infectieux
- $R$ : rétablis / retirés

Le paramètre $\Omega > 0$ agit comme un facteur d'atténuation du taux de transmission effectif :

$$\beta_{\text{eff}} = \frac{\beta}{\Omega}$$

Système différentiel :
- $\frac{dS}{dt} = -\beta_{\text{eff}} \frac{S I}{N}$
- $\frac{dE}{dt} = \beta_{\text{eff}} \frac{S I}{N} - \sigma E$
- $\frac{dI}{dt} = \sigma E - \gamma I$
- $\frac{dR}{dt} = \gamma I$
