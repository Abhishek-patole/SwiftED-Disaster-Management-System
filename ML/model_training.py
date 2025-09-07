import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
import joblib

# Load data
df = pd.read_excel('C:\Users\Abhishek Patole\Desktop\PBL\ML\RainData.xlsx')
df.drop(['Total'], axis=1, inplace=True)
df1 = pd.read_excel('C:\Users\Abhishek Patole\Desktop\PBL\MLFloodDates.xlsx')
df.set_index('Year', inplace=True)

month_year = []
rainfall = []
for i in df.index:
    rainfall.append(list(df.loc[i]))
    for j in df.loc[df.index == i]:
        month_year.append(j + f'{i}')

rainfall = np.array(rainfall).flatten()
month_year = np.array(month_year)
data = pd.DataFrame({'MonthYear': month_year, 'Rainfall': rainfall})

df1.sort_values(by='Year', inplace=True)
flooddata = []

temp1 = list(df1['Month'])
temp2 = list(df1['Year'])
for i in range(len(temp2)):
    flooddata.append(temp1[i] + f'{temp2[i]}')

output = np.nan
data['output'] = output

c = 0
for i in range(len(data['MonthYear'])):
    if c < len(flooddata):
        if data.at[i, 'MonthYear'] == flooddata[c]:
            data.at[i, 'output'] = 1  # Flood
            c += 1
        else:
            data.at[i, 'output'] = 0  # No Flood
    else:
        data = data.fillna(0)
        break

X = np.array(data.drop(['output', 'MonthYear'], axis=1))
y = np.array(data['output'])

# Train the model
clf = LogisticRegression()
clf.fit(X, y)

# Save the model
joblib.dump(clf, 'flood_model.pkl')
print("Model trained and saved as 'flood_model.pkl'")
